<template>
  <div>
    <b-modal
      id="task-modal"
      :no-close-on-esc="true"
      :no-close-on-backdrop="true"
      size="sm"
      :hide-footer="true"
      @hidden="onClose()"
      @show="onShow()"
      @shown="focusInput()"
    >
    <div
      v-if="task"
      slot="modal-header"
      class="task-modal-header p-4"
      :class="cssClass('bg')"
    >
      <div class="d-flex align-items-center mb-3">
        <h2
          class="my-auto"
          :class="cssClass('headings')"
        >
          {{ title }}
        </h2>
        <div
          class="ml-auto d-flex align-items-center"
        >
          <button
            class="cancel-task-btn mr-3"
            :class="cssClass('headings')"
            type="button"
            @click="cancel()"
          >
            {{ $t('cancel') }}
          </button>
          <button
            class="btn btn-secondary d-flex align-items-center justify-content-center"
            :class="{'btn-disabled': !canSave}"
            type="button"
            @click="submit()"
          >
            <div
              v-if="purpose === 'edit'"
              class="m-auto"
            >
              {{ $t('save') }}
            </div>
            <div
              v-if="purpose === 'create'"
              class="m-auto"
            >
              {{ $t('create') }}
            </div>
          </button>
        </div>
      </div>
      <div class="form-group">
        <div class="d-flex align-items-center">
          <lockable-label
            class="mr-auto"
            :class-override="cssClass('headings')"
            :locked="challengeAccessRequired"
            :text="`${$t('text')}*`"
          />
          <div
            id="spi-alert"
            class="d-flex align-items-center"
            :class="cssClass('headings')"
          >
            <div
              class="svg svg-icon color icon-16 mr-1"
              v-html="icons.alert"
            ></div>
            <small
              class="my-1"
            >
              <a
                :class="cssClass('headings')"
              >{{ $t('avoidSPI') }}</a>
            </small>
          </div>
        </div>
        <input
          ref="inputToFocus"
          v-model="task.text"
          class="form-control input-title"
          :class="cssClass('input')"
          type="text"
          required="required"
          spellcheck="true"
          :disabled="challengeAccessRequired"
          :placeholder="$t('addATitle')"
          @focus="setActiveField('title')"
          @keydown="autoCompleteMixinUpdateCarretPosition"
          @keydown.tab="autoCompleteMixinHandleTab($event)"
          @keydown.up="autoCompleteMixinSelectPreviousAutocomplete($event)"
          @keydown.down="autoCompleteMixinSelectNextAutocomplete($event)"
          @keypress.enter="titleEnterHandler($event)"
          @keydown.esc="autoCompleteMixinHandleEscape($event)"
        >
      </div>
      <b-popover
        :target="'spi-alert'"
        triggers="hover"
        placement="bottom"
        offset="-128"
      >
        <div
          v-html="$t('avoidSPIDetails', spiLinkData)">
        </div>
      </b-popover>
      <div class="form-group">
        <lockable-label
          :class-override="cssClass('headings')"
          :locked="challengeAccessRequired"
          text="Image"
        />
        <div class="input-group">
          <input
            ref="inputToFocus"
            v-model="task.image"
            class="form-control input-image"
            :class="cssClass('input')"
            type="text"
            spellcheck="true"
            placeholder="Image URL"
          >
          <div class="input-group-append">
            <button
              class="btn btn-secondary"
              type="button"
              @click="openImagePicker()"
            >
              Pick
            </button>
          </div>
        </div>
      </div>
      <div
        class="form-group mb-0"
      >
        <div class="d-flex align-items-center">
          <lockable-label
            class="mr-auto"
            :class-override="cssClass('headings')"
            :text="`${$t('notes')}`"
          />
          <small
            class="my-1"
          >
            <a
              target="_blank"
              href="https://github.com/HabitRPG/habitica/wiki/Markdown-in-Habitica"
              :class="cssClass('headings')"
            >{{ $t('markdownHelpLink') }}</a>
          </small>
        </div>
        <textarea
          ref="notesTextarea"
          v-model="task.notes"
          class="form-control input-notes"
          :class="cssClass('input')"
          :placeholder="$t('addNotes')"
          @focus="setActiveField('notes')"
          @keydown="autoCompleteMixinUpdateCarretPosition"
          @keydown.tab="autoCompleteMixinHandleTab($event)"
          @keydown.up="autoCompleteMixinSelectPreviousAutocomplete($event)"
          @keydown.down="autoCompleteMixinSelectNextAutocomplete($event)"
          @keypress.enter="autoCompleteMixinSelectAutocomplete($event)"
          @keydown.esc="autoCompleteMixinHandleEscape($event)"
        ></textarea>
        <emoji-auto-complete
          ref="emojiAutocomplete"
          :text="activeFieldText"
          :textbox="textbox"
          :coords="mixinData.autoComplete.coords"
          :caret-position="mixinData.autoComplete.caretPosition"
          @select="selectedAutocomplete"
        />
      </div>
    </div>
    <div
      v-if="task"
      class="task-modal-content px-4"
      :class="cssClass('content')"
    >
      <form
        @submit.stop.prevent="submit()"
      >
        <div
          v-if="task.type === 'reward'"
          class="option mt-3"
        >
          <div class="form-group">
            <label
              v-once
              class="mb-1"
            >{{ $t('cost') }}</label>
            <div class="input-group">
              <div class="input-group-prepend input-group-icon align-items-center">
                <div
                  class="svg-icon gold"
                  v-html="icons.gold"
                ></div>
              </div>
              <input
                v-model="taskValue"
                class="form-control"
                type="number"
                required="required"
                placeholder="Enter a Value"
                step="1"
                min="0"
                @blur="validateValue('taskValue')"
              >
            </div>
          </div>
        </div>
        <div
          v-if="checklistEnabled"
          class="option mt-3"
        >
          <checklist
            :items.sync="task.checklist"
          />
        </div>
        <div
          v-if="task.type === 'habit'"
          class="d-flex justify-content-center mt-3"
        >
          <button
            type="button"
            class="habit-option-container no-transition
            d-flex flex-column justify-content-center align-items-center"
            :class="!task.up ? cssClass('habit-control-disabled') : ''"
            :disabled="challengeAccessRequired"
            @click="toggleUpDirection()"
          >
            <div
              class="habit-option-button no-transition
              d-flex justify-content-center align-items-center mb-2"
              :class="task.up ? cssClass('bg') : ''"
            >
              <div
                class="habit-option-icon svg-icon no-transition"
                :class="task.up ? '' : 'icon-disabled'"
                v-html="icons.positive"
              ></div>
            </div>
            <div
              class="habit-option-label no-transition"
              :class="task.up ? cssClass('icon') : 'label-disabled'"
            >
              {{ $t('positive') }}
            </div>
          </button>
          <button
            type="button"
            class="habit-option-container no-transition
            d-flex flex-column justify-content-center align-items-center"
            :class="!task.down ? cssClass('habit-control-disabled') : ''"
            :disabled="challengeAccessRequired"
            @click="toggleDownDirection()"
          >
            <div
              class="habit-option-button no-transition
              d-flex justify-content-center align-items-center mb-2"
              :class="task.down ? cssClass('bg') : ''"
            >
              <div
                class="habit-option-icon no-transition svg-icon negative mx-auto"
                :class="task.down ? '' : 'icon-disabled'"
                v-html="icons.negative"
              ></div>
            </div>
            <div
              class="habit-option-label no-transition"
              :class="task.down ? cssClass('icon') : 'label-disabled'"
            >
              {{ $t('negative') }}
            </div>
          </button>
        </div>
        <template
          v-if="task.type !== 'reward'"
        >
          <div class="d-flex mt-3 align-items-center">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('difficulty')"
            />
            <information-icon
              tooltip-id="difficultyHelp"
              :tooltip="$t('difficultyHelp')"
            />
          </div>
          <select-difficulty
            :value="task.priority"
            :disabled="challengeAccessRequired"
            @select="setDifficulty($event)"
          />
        </template>
        <div
          v-if="task.type === 'todo' && (!challengeAccessRequired || task.date)"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('dueDate')"
            />
            <datepicker
              :date.sync="task.date"
              :disabled="challengeAccessRequired"
              :highlighted="calendarHighlights"
              :clear-button="true"
            />
          </div>
        </div>
        <div
          v-if="task.type === 'daily'"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('startDate')"
            />
            <datepicker
              :date.sync="task.startDate"
              :disabled="challengeAccessRequired"
              :highlighted="calendarHighlights"
            />
          </div>
        </div>
        <div
          v-if="task.type === 'daily'"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('repeats')"
            />
            <select-translated-array
              :disabled="challengeAccessRequired"
              :items="['daily', 'weekly', 'monthly', 'yearly']"
              :value="task.frequency"
              @select="task.frequency = $event"
            />
          </div>
        </div>
        <div
          v-if="task.type === 'daily'"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('repeatEvery')"
            />
            <div
              class="input-group-outer"
              :class="{disabled: challengeAccessRequired}"
            >
              <div class="input-group">
                <input
                  v-model="task.everyX"
                  class="form-control"
                  type="number"
                  min="0"
                  max="9999"
                  step="1"
                  required="required"
                  :disabled="challengeAccessRequired"
                  @blur="validateValue('task.everyX')"
                >
              </div>
              <div class="input-group-spaced input-group-text">
                {{ repeatSuffix }}
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="task.type === 'daily' && task.frequency === 'weekly'"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('repeatOn')"
            />
            <div class="toggle-group">
              <toggle-checkbox
                v-for="(day, dayNumber) in ['su','m','t','w','th','f','s']"
                :key="dayNumber"
                :tab-index="dayNumber"
                :checked.sync="task.repeat[day]"
                :disabled="challengeAccessRequired"
                :text="weekdaysMin(dayNumber)"
              />
            </div>
          </div>
        </div>
        <div
          v-if="task.type === 'daily' && task.frequency === 'monthly'"
          class="option mt-3"
        >
          <label
            v-once
            class="d-block mb-1"
          >{{ $t('repeatOn') }}</label>
          <div class="form-radio">
            <div class="custom-control custom-radio custom-control-inline">
              <input
                id="repeat-dayOfMonth"
                v-model="repeatsOn"
                class="custom-control-input"
                type="radio"
                value="dayOfMonth"
                name="repeatsOn"
              >
              <label
                class="custom-control-label"
                for="repeat-dayOfMonth"
              >{{ $t('dayOfMonth') }}</label>
            </div>
            <div class="custom-control custom-radio custom-control-inline">
              <input
                id="repeat-dayOfWeek"
                v-model="repeatsOn"
                class="custom-control-input"
                type="radio"
                value="dayOfWeek"
                name="repeatsOn"
              >
              <label
                class="custom-control-label"
                for="repeat-dayOfWeek"
              >{{ $t('dayOfWeek') }}</label>
            </div>
          </div>
        </div>
        <p
          v-if="task.type === 'daily' && schedulingSummary"
          class="scheduling-summary mt-2 mb-0"
        >
          {{ schedulingSummary }}
        </p>
        <div
          v-if="task.type === 'daily' && schedulingWarning"
          class="scheduling-warning mt-2"
        >
          <span
            class="scheduling-warning-icon svg-icon color gray-50"
            v-html="icons.alert"
          ></span>
          <span
            class="scheduling-warning-text"
            v-html="schedulingWarning"
          ></span>
        </div>
        <div
          v-if="task.type !== 'reward'"
          class="option mt-3 reminders"
        >
          <div class="form-group">
            <label
              class="d-block mb-1"
            >Reminders</label>
            <div
              v-if="task.reminders && task.reminders.length > 0"
              class="reminders-list"
            >
              <div
                v-for="(reminder, index) in task.reminders"
                :key="reminder.id || index"
                class="reminder-row d-flex align-items-center mb-2"
              >
                <datepicker
                  class="reminder-date"
                  :date="reminder.startDate"
                  :disabled="challengeAccessRequired"
                  @update:date="setReminderDate(reminder, $event)"
                />
                <input
                  class="form-control reminder-time"
                  type="time"
                  :value="formatReminderTime(reminder)"
                  :disabled="challengeAccessRequired"
                  @input="setReminderTime(reminder, $event.target.value)"
                >
                <button
                  class="btn btn-link reminder-remove"
                  type="button"
                  :disabled="challengeAccessRequired"
                  @click="removeReminder(index)"
                >
                  {{ $t('remove') }}
                </button>
              </div>
            </div>
            <button
              class="btn btn-secondary btn-sm mt-2"
              type="button"
              :disabled="challengeAccessRequired"
              @click="addReminder()"
            >
              {{ $t('add') }}
            </button>
          </div>
        </div>
        <div
          v-if="!groupId"
          class="tags-select option mt-3"
        >
          <div class="tags-inline form-group row">
            <label
              v-once
              class="col-12 mb-1"
            >{{ $t('tags') }}</label>
            <div class="col-12">
              <select-multi
                ref="selectTag"
                :selected-items="task.tags"
                :all-items="user.tags"
                :add-new="true"
                :empty-message="$t('addTags')"
                :search-placeholder="$t('enterTag')"
                @changed="task.tags = $event"
                @addNew="addTag"
              />
            </div>
          </div>
        </div>
        <div
          v-if="showStatAssignment"
          class="stat-assignment option mt-3"
        >
          <div class="form-group row">
            <label
              v-once
              class="col-12 mb-1"
            >{{ $t('assignedStat') }}</label>
            <div class="col-12">
              <div class="stat-dropdown-container">
                <select-list
                  :items="statOptions"
                  :value="task.attribute"
                  key-prop="key"
                  active-key-prop="key"
                  @select="task.attribute = $event.key"
                >
                  <template #item="{ item, button }">
                    <div class="stat-option-content">
                      <span
                        class="stat-option-title"
                        :class="item.key"
                      >
                        {{ $t(item.label) }}
                      </span>
                      <span
                        v-if="!button"
                        class="stat-option-description"
                      >
                        {{ $t(item.description) }}
                      </span>
                    </div>
                  </template>
                </select-list>
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="task.type === 'habit' && !groupId"
          class="option mt-3"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('resetCounter')"
            />
            <select-translated-array
              :disabled="challengeAccessRequired"
              :items="['daily', 'weekly', 'monthly']"
              :value="task.frequency"
              @select="task.frequency = $event"
            />
          </div>
        </div>
        <div
          v-if="task.type === 'habit'"
          class="option mt-3 habit-limits"
        >
          <div class="form-group">
            <lockable-label
              :locked="challengeAccessRequired"
              :text="$t('habitLimitTitle')"
            />
            <div class="small-text text-muted mb-2">
              {{ $t('habitLimitDescription') }}
            </div>
            <div class="habit-limit-row">
              <div class="custom-control custom-checkbox mr-3">
                <input
                  :id="`habit-limit-up-${task._id}`"
                  v-model="habitLimitUpEnabled"
                  class="custom-control-input"
                  type="checkbox"
                  :disabled="challengeAccessRequired"
                >
                <label
                  class="custom-control-label"
                  :for="`habit-limit-up-${task._id}`"
                >
                  {{ $t('habitLimitPositive') }}
                </label>
              </div>
              <div class="limit-input-wrapper">
                <input
                  v-model.number="task.counterUpLimit"
                  class="form-control"
                  type="number"
                  min="1"
                  :disabled="!habitLimitUpEnabled || challengeAccessRequired"
                  :placeholder="$t('habitLimitValue')"
                >
                <div class="small-text text-muted mt-1">
                  {{ $t('habitLimitUsed', { count: task.counterUp || 0 }) }}
                </div>
              </div>
            </div>
            <div class="habit-limit-row mt-2">
              <div class="custom-control custom-checkbox mr-3">
                <input
                  :id="`habit-limit-down-${task._id}`"
                  v-model="habitLimitDownEnabled"
                  class="custom-control-input"
                  type="checkbox"
                  :disabled="challengeAccessRequired"
                >
                <label
                  class="custom-control-label"
                  :for="`habit-limit-down-${task._id}`"
                >
                  {{ $t('habitLimitNegative') }}
                </label>
              </div>
              <div class="limit-input-wrapper">
                <input
                  v-model.number="task.counterDownLimit"
                  class="form-control"
                  type="number"
                  min="1"
                  :disabled="!habitLimitDownEnabled || challengeAccessRequired"
                  :placeholder="$t('habitLimitValue')"
                >
                <div class="small-text text-muted mt-1">
                  {{ $t('habitLimitUsed', { count: task.counterDown || 0 }) }}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="groupId"
          class="option group-options mt-3"
        >
          <div class="form-group row mt-3 mb-3">
            <label
              v-once
              class="col-10 mb-1"
            >{{ $t('assignTo') }}</label>
            <a
              v-if="assignedMembers.length > 0"
              class="col-2 text-right mt-1"
              @click="clearAssignments"
            >
              {{ $t('clear') }}
            </a>
          <div class="col-12">
            <select-multi
              ref="assignMembers"
              :all-items="membersNameAndId"
              :empty-message="$t('unassigned')"
              :pill-invert="true"
              :search-placeholder="$t('chooseTeamMember')"
              :selected-items="assignedMembers"
              @toggle="toggleAssignment($event)"
            />
          </div>
        </div>
          <div
            v-if="['daily', 'todo'].includes(task.type)"
            class="form-group row mt-3 mb-3"
          >
            <label
              v-once
              class="col-12 mb-1"
            >Completion</label>
            <div class="col-12">
              <select
                class="form-control"
                v-model="completionMode"
                :disabled="challengeAccessRequired"
              >
                <option value="all">{{ $t('allAssignedCompletion') }}</option>
                <option value="single">{{ $t('singleCompletion') }}</option>
              </select>
            </div>
          </div>
        </div>
        <div
          v-if="reviewToggleVisible"
          class="option mt-3"
        >
          <div class="form-group">
            <label class="d-block mb-1">{{ $t('reviewRequired') }}</label>
            <div class="toggle-group">
              <toggle-checkbox
                :checked.sync="task.requiresReview"
                :disabled="challengeAccessRequired"
                :text="$t('reviewRequired')"
              />
            </div>
          </div>
        </div>
        <div
          v-if="advancedSettingsAvailable"
          class="advanced-settings mt-3"
        >
          <div
            class="advanced-settings-toggle d-flex justify-content-between align-items-center"
            @click="showAdvancedOptions = !showAdvancedOptions"
          >
            <h3>{{ $t('advancedSettings') }}</h3>
            <div class="toggle-up">
              <div
                class="svg-icon"
                :class="{'toggle-open': showAdvancedOptions}"
                v-html="icons.chevron"
              ></div>
            </div>
          </div>
          <b-collapse
            id="advancedOptionsCollapse"
            v-model="showAdvancedOptions"
          >
            <div>
              <div
                v-if="advancedSettingsShowRestoreStreak"
                class="option mt-3"
              >
                <div class="form-group">
                  <label
                    v-once
                    class="mb-1"
                  >{{ $t('restoreStreak') }}</label>
                  <div class="input-group">
                    <div class="input-group-prepend streak-addon input-group-icon">
                      <div
                        v-once
                        class="svg-icon"
                        v-html="icons.streak"
                      ></div>
                    </div>
                    <input
                      v-model="task.streak"
                      class="form-control"
                      type="number"
                      min="0"
                      step="1"
                      required="required"
                      @blur="validateValue('task.streak')"
                    >
                  </div>
                </div>
              </div>
              <div
                v-if="advancedSettingsShowAdjustCounter"
                class="option mt-3"
              >
                <div class="form-group">
                  <label
                    v-once
                    class="mb-1"
                  >{{ $t('adjustCounter') }}</label>
                  <div
                    class="row streak-inputs"
                    :class="{'both': task.up && task.down}"
                  >
                    <div
                      v-if="task.up"
                      class="positive"
                      :class="{'col-6': task.down, 'col-12': !task.down}"
                    >
                      <div class="input-group">
                        <div class="input-group-prepend positive-addon input-group-icon">
                          <div
                            v-once
                            class="svg-icon"
                            v-html="icons.positive"
                          ></div>
                        </div>
                        <input
                          v-model="task.counterUp"
                          class="form-control"
                          type="number"
                          min="0"
                          step="1"
                          required="required"
                          @blur="validateValue('task.counterUp')"
                        >
                      </div>
                    </div>
                    <div
                      v-if="task.down"
                      class="negative"
                      :class="{'col-6': task.up, 'col-12': !task.up}"
                    >
                      <div class="input-group">
                        <div class="input-group-prepend negative-addon input-group-icon">
                          <div
                            v-once
                            class="svg-icon"
                            v-html="icons.negative"
                          ></div>
                        </div>
                        <input
                          v-model="task.counterDown"
                          class="form-control"
                          type="number"
                          min="0"
                          step="1"
                          required="required"
                          @blur="validateValue('task.counterDown')"
                        >
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                v-if="advancedSettingsShowTaskAlias"
                class="option mt-3"
              >
                <div class="form-group">
                  <label
                    v-once
                    class="mb-1"
                  >{{ $t('taskAlias') }}

                    <information-icon
                      tooltip-id="taskAlias"
                      :tooltip="$t('taskAliasPopover')"
                    />
                  </label>
                  <div class="input-group">
                    <input
                      v-model="task.alias"
                      class="form-control"
                      :placeholder="$t('taskAliasPlaceholder')"
                      type="text"
                    >
                  </div>
                </div>
              </div>
            </div>
          </b-collapse>
        </div>
        <div
          v-if="purpose !== 'create' && !challengeAccessRequired"
          class="d-flex justify-content-center mt-4 mb-4"
        >
          <button
            class="delete-task-btn d-flex"
            type="button"
            @click="destroy()"
          >
            <div
              v-once
              class="svg-icon"
              v-html="icons.destroy"
            ></div>
            <span class="delete-text mt-1">
              {{ $t('deleteTaskType', { type: $t(task.type) }) }}
            </span>
          </button>
        </div>
        <div
          v-if="purpose === 'create'"
          slot="modal-footer"
          class="task-modal-footer d-flex justify-content-center align-items-center mt-4 mb-4"
        >
          <button
            class="btn btn-primary btn-footer
          d-flex align-items-center justify-content-center"
            :class="{'btn-disabled': !canSave}"
            type="button"
            @click="submit()"
          >
            {{ $t('create') }}
          </button>
        </div>
        <div
          v-else
          class="task-modal-footer mt-4"
        >
        </div>
      </form>
    </div>
    </b-modal>
    <b-modal
      id="task-image-picker"
      modal-class="task-image-picker-modal"
      :hide-footer="true"
      title="Select an Image"
      size="lg"
    >
      <div class="image-picker">
        <div class="d-flex align-items-center mb-3">
          <input
            ref="imageUploadInput"
            class="form-control-file"
            type="file"
            accept="image/*"
            @change="handleImageUpload"
          >
        </div>
        <div class="mb-3">
          <input
            v-model.trim="imageFilter"
            class="form-control"
            type="text"
            placeholder="Filter images"
            aria-label="Filter images"
          >
        </div>
        <div v-if="imageUploadError" class="text-danger mb-2">
          {{ imageUploadError }}
        </div>
        <div v-if="imageItems.length === 0" class="text-muted">
          No images found.
        </div>
        <div class="image-grid">
          <button
            v-for="item in filteredImageItems"
            :key="item.key"
            class="image-tile"
            type="button"
            @click="selectImage(item.url)"
          >
            <img :src="item.url" :alt="item.key">
            <div class="image-key">{{ item.key }}</div>
          </button>
        </div>
      </div>
    </b-modal>
  </div>
</template>

<style lang="scss">
  @import '@/assets/scss/colors.scss';

  #task-modal {
    a:not(.dropdown-item) {
      font-size: 12px;
      line-height: 1.33;
    }

    .modal-dialog.modal-sm {
      max-width: 448px;
    }

    .form-group {
      margin-bottom: 0;
    }

    .custom-control-input {
      z-index: -1;
      opacity: 0;
    }

    .modal-header {
      .form-group {
        margin-bottom: 1rem;
      }
    }

    .habit-option-container {
      &, &:focus, &:active, &:hover {
        outline: 0;
        border: 0;
        background: none;
      }
    }

    .no-transition {
      transition: none;
    }

    input, textarea {
      transition-property: border-color, box-shadow, color, background;
      background-color: rgba($white, 0.5);
      &:focus:not(:disabled), &:active:not(:disabled), &:hover:not(:disabled) {
        background-color: rgba($white, 0.75);
      }
    }

    .modal-content {
      border-radius: 8px;
      border: none;
      box-shadow: 0 14px 28px 0 rgba($black, 0.24), 0 10px 10px 0 rgba($black, 0.28);
    }

    .modal-header, .modal-body, .modal-footer {
      padding: 0px;
      border: none;
    }

    .cursor-auto {
      cursor: auto;
    }

    .task-modal-header {
      position: relative;
      color: $white;
      width: 100%;
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;

      h2 {
        color: $white;
      }
    }

    .info-icon {
      float: left;
      height: 16px;
      width: 16px;
      margin-top: 2px;
      color: $gray-200;
    }

    .option {
      position: relative;

      .custom-control-label p {
        word-break: break-word;
      }
    }

    .reminders {
      .reminder-row {
        gap: 0.5rem;

        .reminder-date {
          flex: 1 1 auto;
        }

        .reminder-time {
          max-width: 120px;
        }

        .reminder-remove {
          padding: 0 0.25rem;
        }
      }
    }

    .option-item {
      margin-right: 48px;
      cursor: pointer;

      &:last-child {
        margin-right: 0px;
      }

      &-box {
        width: 64px;
        height: 64px;
        border-radius: 2px;
        background: $gray-600;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      &-label {
        color: $gray-50;
        text-align: center;
        transition-property: none;
      }
    }

    .category-wrap {
      cursor: pointer;
      margin-top: 0px;
      width: 100%;
    }

    .category-box {
      bottom: 0px;
      left: 40px;
      top: auto;
      z-index: 11;

      .container {
        max-height: 90vh;
        overflow: auto;
      }
    }

    .datetime-buttons {
      display: flex;
      flex-direction: row;

      .btn {
        flex: 1;
      }
    }

    .delete-task-btn, .cancel-task-btn {
      border: 0;
      background: none;
      padding-right: 0;
      color: inherit;
      cursor: pointer;

      &:hover, &:active, &:focus {
        border: none !important;
        background: none !important;
        outline: none !important;

        text-decoration: underline;
      }
    }

    .delete-task-btn {
      height: 1.5rem;
      align-items: center;

      &:hover, &:focus, &:active {
        text-decoration: underline;
        text-decoration-color: $maroon-50;
      }

      .delete-text {
        font-size: 14px;
        font-weight: normal;
        font-stretch: normal;
        font-style: normal;
        line-height: 1.71;
        letter-spacing: normal;
        color: $maroon-50;
        height: 1.5rem;
      }

      .svg-icon {
        svg {
          height: 1rem;
          width: 1rem;
          object-fit: contain;
          display: inline;
        }

        margin-right: 0.5rem;
        color: $maroon-50;
        display: inline;
      }
    }

    .task-modal-footer {
      margin: 0;
      width: 100%;

      .cancel-task-btn {
        margin-right: 16px;
        color: $blue-10;
      }
  }

    .weekday-check {
      margin-left: 0px;
      width: 57px;
    }

    .advanced-settings {
      min-height: 3rem;
      background-color: $gray-700;
      margin-left: -1.5rem;
      margin-right: -1.5rem;

      padding: 0.75rem 1.5rem;

      .form-group:last-of-type {
        margin-bottom: 0.75rem;
      }

      &-toggle {
        cursor: pointer;
      }

      h3 {
        height: 1.5rem;
        // Condensed is the default for h3
        font-family: Roboto;
        font-size: 14px;
        font-weight: bold;
        font-stretch: normal;
        font-style: normal;
        line-height: 1.71;
        letter-spacing: normal;
        color: $gray-10;
        margin: 0;
      }

      .attributes .custom-control {
        margin-right: 40px;
      }

      .toggle-up .svg-icon {
        width: 1rem;
      }

      .toggle-up svg {
        width: 1rem;
        height: 1rem;
      }

      .toggle-open {
        transform: rotate(180deg);
      }

      .attr-description {
        border-bottom: 1px dashed;
      }

      label {
        height: 1.5rem;
        letter-spacing: normal;
        color: $gray-50;
      }
    }

    .form-radio {
      .custom-control {
        margin-bottom: 0;
      }
    }

    .btn-disabled {
      background-color: $white;
      border: 2px solid transparent;
      color: $gray-200;
      line-height: 1.714;
      box-shadow: 0px 1px 3px 0px rgba(26, 24, 29, 0.12), 0px 1px 2px 0px rgba(26, 24, 29, 0.24);
      cursor: not-allowed;
      opacity: 0.6;

      &:focus {
        background-color: $white;
        border: 2px solid $purple-400;
        box-shadow: none;
      }

      &:active {
        box-shadow: 0px 1px 3px 0px rgba(26, 24, 29, 0.12), 0px 1px 2px 0px rgba(26, 24, 29, 0.24);
      }
    }

    .b-popover {
      margin-top: -5px;
      max-width: 330px;
    }

    .popover-body {
      text-align: left;

      a {
        color: $gray-500;
        text-decoration: underline;
      }
    }
  }

  @media only screen and (max-width: 768px) {
    .option-item {
      margin-right: 12px !important;
    }
  }

  .streak-addon path {
    fill: $gray-200;
  }

  .stat-dropdown-container {
    .select-list {
      .selectListItem {
        margin-bottom: 0;

        &:last-child {
          margin-bottom: 0;
        }
      }

      .selectListItem .dropdown-item {
        padding: 8px 16px !important;
        height: auto !important;
        white-space: normal;
        word-wrap: break-word;

        &:hover,
        &:focus {
          background-color: rgba($purple-600, 0.25) !important;
        }
      }

      .dropdown-toggle {
        display: flex;
        align-items: center;

        .stat-option-content {
          display: flex;
          align-items: center;

          .stat-option-title {
            font-weight: normal;
            color: $gray-50;
            margin-bottom: 0;
          }
        }
      }
    }

    .stat-option-content {
      display: block;
      width: 100%;

      .stat-option-title {
        display: block;
        font-family: Roboto;
        font-weight: 700;
        font-size: 14px;
        line-height: 1.71;
        text-transform: capitalize;
        margin-bottom: 4px;

        &.str {
          color: $maroon-100;
        }

        &.int {
          color: $blue-50;
        }

        &.con {
          color: $yellow-5;
        }

        &.per {
          color: $purple-300;
        }
      }

      .stat-option-description {
        display: block;
        font-family: Roboto;
        font-weight: 400;
        font-size: 12px;
        line-height: 16px;
        color: $gray-100;
        margin-bottom: 0;
      }
    }
  }

  #task-image-picker,
  .task-image-picker-modal {
    .image-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 200px));
      gap: 0.75rem;
      justify-items: start;
    }

    .image-tile {
      border: 1px solid $gray-500;
      background: $gray-700;
      padding: 0.5rem;
      border-radius: 6px;
      text-align: left;
      color: $gray-100;
      width: 100%;
      max-width: 200px;
    }

    .image-tile img {
      width: 100%;
      max-width: 200px;
      max-height: 200px;
      height: 200px;
      object-fit: contain;
      border-radius: 4px;
      display: block;
      margin-bottom: 0.5rem;
    }

    .image-key {
      font-size: 12px;
      word-break: break-word;
      opacity: 0.8;
    }
  }
</style>

<style lang="scss" scoped>
  @import '@/assets/scss/colors.scss';

  .gold {
    width: 1rem;
    height: 1rem;
  }

  .scheduling-summary {
    font-family: 'Roboto', sans-serif;
    font-weight: 400;
    font-style: normal;
    font-size: 12px;
    line-height: 16px;
    color: $gray-50;
    text-align: left;
  }

  .scheduling-warning {
    display: flex;
    align-items: flex-start;
    font-family: 'Roboto', sans-serif;
    font-weight: 400;
    font-style: normal;
    font-size: 12px;
    line-height: 16px;
    color: $gray-50;
  }

  .scheduling-warning-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    margin-right: 6px;
    margin-top: -1px;
  }

  .scheduling-warning-text {
    flex: 1;
  }

  label {
    display: inline-flex;
    align-items: center;
  }

  .habit-option {
    &-container {
      min-width: 3rem;

      &:not(:disabled) {
        cursor: pointer;
      }

      &:first-of-type {
        margin-right: 2rem;
      }
    }

    &-button {
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 50%;
    }

    &-icon {
      width: 10px;
      height: 10px;
      color: $white;

      &.icon-disabled {
        color: $gray-200;
      }

      &.negative {
        margin-top: 0.5rem;
      }
    }

    &-label {
      font-size: 12px;
      font-weight: bold;
      text-align: center;

      &.label-disabled {
        color: $gray-100;
        font-weight: normal;
      }
    }
  }

  .habit-limits {
    .habit-limit-row {
      display: flex;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 0.75rem;
      padding: 0.75rem;
      border: 1px solid $gray-500;
      border-radius: 6px;
      background: $gray-700;
    }

    .limit-input-wrapper {
      min-width: 140px;
    }

    .custom-control-label {
      font-weight: 600;
    }
  }

  input, textarea, input.form-control, textarea.form-control {
    padding: 0.25rem 0.75rem;
    line-height: 1.71;
  }

  .input-title {
    height: 2rem;
  }

  .input-notes {
    height: 3.5rem;
  }

  label {
    font-size: 14px;
    font-weight: bold;
    line-height: 1.71;
  }

  .flex-group {
    display: flex;

    .flex {
      flex: 1;
    }
  }

  .streak-inputs.both {
    .positive {
      padding-right: 6px;
    }

    .negative {
      padding-left: 6px;
    }
  }

  .input-group-text {
    font-size: 14px;
    font-weight: bold;
    font-stretch: normal;
    font-style: normal;
    line-height: 1.71;
    letter-spacing: normal;
    text-align: center;
    color: $gray-50;
    border: 0;
  }

  .input-group-outer.disabled .input-group-text {
    color: $gray-200;
  }
</style>

<script>
import axios from 'axios';
import moment from 'moment';
import get from 'lodash/get';
import set from 'lodash/set';
import { v4 as uuid } from 'uuid';
import Datepicker from '@/components/ui/datepicker';
import toggleCheckbox from '@/components/ui/toggleCheckbox';
import markdownDirective from '@/directives/markdown';
import { mapGetters, mapActions, mapState } from '@/libs/store';
import checklist from './modal-controls/checklist';
import SelectMulti from './modal-controls/selectMulti';
import selectDifficulty from '@/components/tasks/modal-controls/selectDifficulty';
import selectTranslatedArray from '@/components/tasks/modal-controls/selectTranslatedArray';
import lockableLabel from '@/components/tasks/modal-controls/lockableLabel';
import selectList from '@/components/ui/selectList';

import syncTask from '../../mixins/syncTask';
import emojiAutoComplete from '@/components/chat/emojiAutoComplete';
import { autoCompleteHelperMixin } from '@/mixins/autoCompleteHelper';

import positiveIcon from '@/assets/svg/positive.svg?raw';
import negativeIcon from '@/assets/svg/negative.svg?raw';
import streakIcon from '@/assets/svg/streak.svg?raw';
import deleteIcon from '@/assets/svg/delete.svg?raw';
import goldIcon from '@/assets/svg/gold.svg?raw';
import chevronIcon from '@/assets/svg/chevron.svg?raw';
import calendarIcon from '@/assets/svg/calendar.svg?raw';
import gripIcon from '@/assets/svg/grip.svg?raw';
import InformationIcon from '@/components/ui/informationIcon.vue';
import alertIcon from '@/assets/svg/for-css/alert-white.svg?raw';

export default {
  components: {
    InformationIcon,
    SelectMulti,
    Datepicker,
    checklist,
    selectDifficulty,
    selectTranslatedArray,
    toggleCheckbox,
    lockableLabel,
    selectList,
    emojiAutoComplete,
  },
  directives: {
    markdown: markdownDirective,
  },
  mixins: [syncTask, autoCompleteHelperMixin],
  // purpose is either create or edit, task is the task created or edited
  props: ['task', 'purpose', 'challengeId', 'groupId'],
  data () {
    return {
      textbox: null,
      activeField: 'title',
      showAssignedSelect: false,
      newChecklistItem: null,
      icons: Object.freeze({
        negative: negativeIcon,
        positive: positiveIcon,
        destroy: deleteIcon,
        gold: goldIcon,
        chevron: chevronIcon,
        streak: streakIcon,
        calendar: calendarIcon,
        grip: gripIcon,
        alert: alertIcon,
      }),
      members: [],
      membersNameAndId: [],
      memberNamesById: {},
      assignedMembers: [],
      managers: [],
      showAdvancedOptions: false,
      imageItems: [],
      imageFilter: '',
      imageUploadError: '',
      attributesStrings: {
        str: 'strength',
        int: 'intelligence',
        con: 'constitution',
        per: 'perception',
      },
      statOptions: [
        { key: 'str', label: 'strength', description: 'strTaskText' },
        { key: 'int', label: 'intelligence', description: 'intTaskText' },
        { key: 'con', label: 'constitution', description: 'conTaskText' },
        { key: 'per', label: 'perception', description: 'perTaskText' },
      ],
      calendarHighlights: { dates: [new Date()] },
      spiLinkData: {
        firstLink: '<a href="/static/privacy#section_1" target="_blank" rel="noopener noreferrer">',
        secondLink: '<a href="/static/privacy" target="_blank" rel="noopener noreferrer">',
        linkClose: '</a>',
      },
      taskValue: 0,
    };
  },
  computed: {
    ...mapGetters({
      getTaskClasses: 'tasks:getTaskClasses',
      canDeleteTask: 'tasks:canDelete',
    }),
    ...mapState({
      user: 'user.data',
      dayMapping: 'constants.DAY_MAPPING',
      ATTRIBUTES: 'constants.ATTRIBUTES',
    }),
    filteredImageItems () {
      const filter = this.imageFilter.trim().toLowerCase();
      if (!filter) return this.imageItems;
      return this.imageItems.filter(item => item.key.toLowerCase().includes(filter));
    },
    habitLimitUpEnabled: {
      get () {
        if (!this.task || this.task.type !== 'habit') return false;
        return Number(this.task.counterUpLimit) > 0;
      },
      set (value) {
        if (!this.task || this.task.type !== 'habit') return;
        if (!value) {
          this.$set(this.task, 'counterUpLimit', null);
          return;
        }
        const current = Number(this.task.counterUpLimit);
        this.$set(this.task, 'counterUpLimit', Number.isFinite(current) && current > 0 ? Math.floor(current) : 1);
      },
    },
    habitLimitDownEnabled: {
      get () {
        if (!this.task || this.task.type !== 'habit') return false;
        return Number(this.task.counterDownLimit) > 0;
      },
      set (value) {
        if (!this.task || this.task.type !== 'habit') return;
        if (!value) {
          this.$set(this.task, 'counterDownLimit', null);
          return;
        }
        const current = Number(this.task.counterDownLimit);
        this.$set(this.task, 'counterDownLimit', Number.isFinite(current) && current > 0 ? Math.floor(current) : 1);
      },
    },
    // region advanced settings
    advancedSettingsShowAdjustCounter () {
      return this.task.type === 'habit'
        && this.isUserTask && this.purpose === 'edit'
        && (this.task.up || this.task.down);
    },
    advancedSettingsShowRestoreStreak () {
      return this.task.type === 'daily' && this.isUserTask
        && this.purpose === 'edit';
    },
    advancedSettingsShowTaskAlias () {
      return true
      // return this.isUserTask && this.user.preferences.developerMode;
    },
    advancedSettingsAvailable () {
      return true
      // return this.advancedSettingsShowRestoreStreak
      //     || this.advancedSettingsShowAdjustCounter
      //     || this.advancedSettingsShowTaskAlias;
    },
    // endregion advanced settings
    checklistEnabled () {
      return ['daily', 'todo'].indexOf(this.task.type) > -1 && !this.isOriginalChallengeTask;
    },
    isChallengeTask () {
      return Boolean(this.task.challenge && this.task.challenge.id);
    },
    isUserTask () {
      return !this.challengeId && !this.groupId;
    },
    challengeAccessRequired () {
      return this.isUserTask && this.isChallengeTask;
    },
    isOriginalChallengeTask () {
      const isUserChallenge = Boolean(this.task.userId);
      return !isUserChallenge
        && (this.challengeId || (this.task.challenge && this.task.challenge.id));
    },
    canDelete () {
      return this.purpose !== 'create' && this.canDeleteTask(this.task);
    },
    canSave () {
      return this.task && this.task.text && this.task.text.length > 0;
    },
    title () {
      const type = this.$t(this.task.type);
      return this.$t(this.purpose === 'edit' ? 'editATask' : 'createTask', { type });
    },
    repeatSuffix () {
      const { task } = this;

      // once changed it is a string
      const everyXValue = +task.everyX;

      if (task.frequency === 'daily') {
        return everyXValue === 1 ? this.$t('day') : this.$t('days');
      } if (task.frequency === 'weekly') {
        return everyXValue === 1 ? this.$t('week') : this.$t('weeks');
      } if (task.frequency === 'monthly') {
        return everyXValue === 1 ? this.$t('month') : this.$t('months');
      } if (task.frequency === 'yearly') {
        return everyXValue === 1 ? this.$t('year') : this.$t('years');
      }
      return null;
    },
    schedulingSummary () {
      if (!this.task || this.task.type !== 'daily') return '';
      const { task } = this;
      const everyXValue = +task.everyX;

      let interval;
      if (task.frequency === 'daily') {
        interval = everyXValue === 1 ? this.$t('everyDay') : this.$t('everyXDays', { count: everyXValue });
      } else if (task.frequency === 'weekly') {
        interval = everyXValue === 1 ? this.$t('everyWeek') : this.$t('everyXWeeks', { count: everyXValue });
      } else if (task.frequency === 'monthly') {
        interval = everyXValue === 1 ? this.$t('everyMonth') : this.$t('everyXMonths', { count: everyXValue });
      } else if (task.frequency === 'yearly') {
        interval = everyXValue === 1 ? this.$t('everyYear') : this.$t('everyXYears', { count: everyXValue });
      } else {
        return '';
      }

      let details = '';
      if (task.frequency === 'weekly') {
        const dayNames = {
          su: 'Sunday',
          m: 'Monday',
          t: 'Tuesday',
          w: 'Wednesday',
          th: 'Thursday',
          f: 'Friday',
          s: 'Saturday',
        };
        const activeDays = Object.keys(task.repeat || {}).filter(d => task.repeat[d]);
        if (activeDays.length > 0) {
          details = ` on ${activeDays.map(d => dayNames[d]).join(', ')}`;
        }
      } else if (task.frequency === 'monthly' && task.startDate) {
        const dayOfMonth = moment(task.startDate).date();
        if (task.weeksOfMonth && task.weeksOfMonth.length > 0) {
          const weekNum = task.weeksOfMonth[0] + 1;
          const weekStr = String(weekNum);
          const lastDigit = weekStr.slice(-1);
          let suffix = 'th';
          if (lastDigit === '1' && weekStr !== '11') suffix = 'st';
          if (lastDigit === '2' && weekStr !== '12') suffix = 'nd';
          if (lastDigit === '3' && weekStr !== '13') suffix = 'rd';
          const dayName = moment(task.startDate).format('dddd');
          details = ` on the ${weekNum}${suffix} ${dayName} of the month`;
        } else if (task.daysOfMonth && task.daysOfMonth.length > 0) {
          const dom = task.daysOfMonth[0];
          const domStr = String(dom);
          const lastDigit = domStr.slice(-1);
          let suffix = 'th';
          if (lastDigit === '1' && domStr !== '11') suffix = 'st';
          if (lastDigit === '2' && domStr !== '12') suffix = 'nd';
          if (lastDigit === '3' && domStr !== '13') suffix = 'rd';
          details = ` on the ${dom}${suffix}`;
        } else {
          const domStr = String(dayOfMonth);
          const lastDigit = domStr.slice(-1);
          let suffix = 'th';
          if (lastDigit === '1' && domStr !== '11') suffix = 'st';
          if (lastDigit === '2' && domStr !== '12') suffix = 'nd';
          if (lastDigit === '3' && domStr !== '13') suffix = 'rd';
          details = ` on the ${dayOfMonth}${suffix}`;
        }
      } else if (task.frequency === 'yearly' && task.startDate) {
        details = ` on ${moment(task.startDate).format('MMMM Do')}`;
      }

      return `${this.$t('repeats')} ${interval}${details}`;
    },
    schedulingWarning () {
      if (!this.task || this.task.type !== 'daily') return '';
      const { task } = this;
      if (task.frequency === 'monthly'
        && task.weeksOfMonth && task.weeksOfMonth.length > 0
        && task.weeksOfMonth[0] === 4
        && task.startDate) {
        const dayName = moment(task.startDate).format('dddd');
        return this.$t('fifthWeekWarning', { day: dayName });
      }
      return '';
    },
    repeatsOn: {
      get () {
        let repeatsOn = 'dayOfMonth';

        if (this.task.type === 'daily' && this.task.weeksOfMonth && this.task.weeksOfMonth.length > 0) {
          repeatsOn = 'dayOfWeek';
        }

        return repeatsOn;
      },
      set (newRepeatsOn) {
        this.calculateMonthlyRepeatDays(newRepeatsOn);
      },
    },
    selectedTags () {
      return this.getTagsFor(this.task);
    },
    activeFieldText () {
      if (!this.task) return '';
      return this.activeField === 'title' ? (this.task.text || '') : (this.task.notes || '');
    },
    showStatAssignment () {
      return this.task.type !== 'reward'
        && !this.groupId
        && this.user.preferences.automaticAllocation === true
        && this.user.preferences.allocationMode === 'taskbased';
    },
    completionMode: {
      get () {
        if (!this.task?.group) return 'all';
        return this.task.group.completeByAll === false ? 'single' : 'all';
      },
      set (value) {
        if (!this.task.group) this.$set(this.task, 'group', {});
        this.$set(this.task.group, 'completeByAll', value !== 'single');
      },
    },
    reviewToggleVisible () {
      if (!this.task) return false;
      const isGroupOrChallenge = Boolean(this.groupId || this.challengeId || this.isOriginalChallengeTask);
      return isGroupOrChallenge && ['daily', 'todo'].includes(this.task.type);
    },
  },
  watch: {
    task () {
      this.syncTask();
      this.normalizeReminders();
      this.normalizeGroupOptions();
      this.normalizeReviewOptions();
    },
    'task.startDate': function taskStartDate () {
      this.calculateMonthlyRepeatDays();
    },
    'task.frequency': function taskFrequency () {
      this.calculateMonthlyRepeatDays();
    },
  },
  async mounted () {
    if (this.groupId) {
      const groupResponse = await axios.get(`/api/v4/groups/${this.groupId}`);
      this.managers = Object.keys(groupResponse.data.data.managers);
      this.managers.push(groupResponse.data.data.leader._id);
    }
  },
  methods: {
    ...mapActions({
      saveTask: 'tasks:save',
      destroyTask: 'tasks:destroy',
      createTask: 'tasks:create',
      createTag: 'tags:createTag',
    }),
    cssClass (suffix) {
      if (!this.task) {
        return '';
      }

      return this.getTaskClasses(this.task, `${this.purpose === 'edit' ? 'edit' : 'create'}-modal-${suffix}`);
    },
    setDifficulty (level) {
      if (this.challengeAccessRequired) return;
      this.task.priority = level;
    },
    toggleUpDirection () {
      if (this.challengeAccessRequired) return;
      this.task.up = !this.task.up;
    },
    toggleDownDirection () {
      if (this.challengeAccessRequired) return;
      this.task.down = !this.task.down;
    },
    weekdaysMin (dayNumber) {
      return this.$t(`weekdaysMin${dayNumber}`);
    },
    async onShow () {
      await this.syncTask();
      this.normalizeReminders();
      this.normalizeGroupOptions();
    },
    async openImagePicker () {
      this.imageUploadError = '';
      this.imageFilter = '';
      await this.fetchImageItems();
      this.$root.$emit('bv::show::modal', 'task-image-picker');
    },
    async fetchImageItems () {
      try {
        const response = await axios.get('/api/v4/media/tasks');
        this.imageItems = response.data.data || [];
      } catch (err) {
        this.imageItems = [];
      }
    },
    async handleImageUpload (event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      this.imageUploadError = '';
      try {
        const sign = await axios.post('/api/v4/media/tasks/sign-upload', {
          filename: file.name,
          contentType: file.type,
          size: file.size,
        });
        const { uploadUrl, publicUrl } = sign.data.data;
        const uploadRes = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': file.type,
          },
          body: file,
        });
        if (!uploadRes.ok) {
          throw new Error('Upload failed.');
        }
        this.task.image = publicUrl;
        await this.fetchImageItems();
        this.$root.$emit('bv::hide::modal', 'task-image-picker');
      } catch (err) {
        this.imageUploadError = err.response?.data?.message || 'Upload failed.';
      } finally {
        if (this.$refs.imageUploadInput) this.$refs.imageUploadInput.value = '';
      }
    },
    selectImage (url) {
      this.task.image = url;
      this.$root.$emit('bv::hide::modal', 'task-image-picker');
    },
    normalizeHabitLimits () {
      if (!this.task || this.task.type !== 'habit') return;
      const normalize = value => {
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed <= 0) return null;
        return Math.floor(parsed);
      };
      this.task.counterUpLimit = normalize(this.task.counterUpLimit);
      this.task.counterDownLimit = normalize(this.task.counterDownLimit);
    },
    normalizeReminders () {
      if (!this.task) return;
      if (!Array.isArray(this.task.reminders)) {
        this.$set(this.task, 'reminders', []);
        return;
      }
      this.task.reminders = this.task.reminders.map(reminder => ({
        ...reminder,
        startDate: reminder.startDate ? new Date(reminder.startDate) : null,
        time: reminder.time ? new Date(reminder.time) : null,
      }));
    },
    normalizeGroupOptions () {
      if (!this.task) return;
      if (!this.groupId && !this.task?.group?.id) return;
      if (!this.task.group) this.$set(this.task, 'group', {});
      if (typeof this.task.group.completeByAll !== 'boolean') {
        this.$set(this.task.group, 'completeByAll', true);
      }
    },
    normalizeReviewOptions () {
      if (!this.task) return;
      if (typeof this.task.requiresReview !== 'boolean') {
        this.$set(this.task, 'requiresReview', false);
      }
    },
    defaultReminderDate () {
      if (this.task.type === 'todo' && this.task.date) return new Date(this.task.date);
      if (this.task.type === 'daily' && this.task.startDate) return new Date(this.task.startDate);
      return new Date();
    },
    defaultReminderTime (baseDate) {
      const date = new Date(baseDate);
      date.setHours(9, 0, 0, 0);
      return date;
    },
    addReminder () {
      if (!this.task.reminders) this.$set(this.task, 'reminders', []);
      const startDate = this.defaultReminderDate();
      const time = this.defaultReminderTime(startDate);
      this.task.reminders.push({
        id: uuid(),
        startDate,
        time,
      });
    },
    removeReminder (index) {
      if (!this.task?.reminders) return;
      this.task.reminders.splice(index, 1);
    },
    formatReminderTime (reminder) {
      if (!reminder?.time) return '';
      const date = new Date(reminder.time);
      if (Number.isNaN(date.getTime())) return '';
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${hours}:${minutes}`;
    },
    setReminderDate (reminder, date) {
      if (!reminder || !date) return;
      reminder.startDate = date;
      const timeSource = reminder.time ? new Date(reminder.time) : date;
      const updated = new Date(date);
      updated.setHours(timeSource.getHours(), timeSource.getMinutes(), 0, 0);
      reminder.time = updated;
    },
    setReminderTime (reminder, timeString) {
      if (!reminder || !timeString) return;
      const [hours, minutes] = timeString.split(':').map(Number);
      const baseDate = reminder.startDate
        ? new Date(reminder.startDate)
        : (reminder.time ? new Date(reminder.time) : new Date());
      const updated = new Date(baseDate);
      updated.setHours(hours || 0, minutes || 0, 0, 0);
      reminder.time = updated;
      if (!reminder.startDate) reminder.startDate = new Date(baseDate);
    },
    cleanReminders () {
      if (!this.task?.reminders) return;
      this.task.reminders = this.task.reminders.filter(reminder => reminder && reminder.time && reminder.startDate);
    },
    formattedDate (date) {
      return moment(date).format('MM/DD/YYYY');
    },
    calculateMonthlyRepeatDays (newRepeatsOn) {
      if (!this.task) return;
      const { task } = this;
      const repeatsOn = newRepeatsOn || this.repeatsOn;

      if (task.frequency === 'monthly') {
        if (repeatsOn === 'dayOfMonth') {
          const date = moment(task.startDate).date();
          task.weeksOfMonth = [];
          task.daysOfMonth = [date];
        } else if (repeatsOn === 'dayOfWeek') {
          const week = Math.ceil(moment(task.startDate).date() / 7) - 1;
          const dayOfWeek = moment(task.startDate).day();
          const shortDay = this.dayMapping[dayOfWeek];
          task.daysOfMonth = [];
          task.weeksOfMonth = [week];
          for (const key of Object.keys(task.repeat)) {
            task.repeat[key] = false;
          }
          task.repeat[shortDay] = true;
        }
      }
    },
    async submit () {
      if (!this.canSave) return;
      if (this.newChecklistItem) this.addChecklistItem();
      this.cleanReminders();
      this.normalizeHabitLimits();

      if (this.task.type === 'reward') {
        this.validateValue('taskValue');
        this.task.value = this.taskValue;
      }

      if (this.purpose === 'create') {
        if (this.challengeId) {
          const response = await this.$store.dispatch('tasks:createChallengeTasks', {
            challengeId: this.challengeId,
            tasks: [this.task],
          });
          Object.assign(this.task, response);
          this.$emit('taskCreated', this.task);
        } else if (this.groupId) {
          const response = await this.$store.dispatch('tasks:createGroupTasks', {
            groupId: this.groupId,
            tasks: [this.task],
          });
          Object.assign(this.task, response);
          await this.$store.dispatch('tasks:assignTask', {
            taskId: this.task._id,
            assignedUserIds: this.assignedMembers,
          });
          this.assignedMembers.forEach(memberId => {
            if (!this.task.assignedUsersDetail) this.task.assignedUsersDetail = {};
            this.task.assignedUsersDetail[memberId] = {
              assignedDate: new Date(),
              assigningUsername: this.user.auth.local.username,
              completed: false,
            };
          });
          this.$emit('taskCreated', this.task);
        } else {
          this.createTask(this.task);
        }
      } else {
        await this.saveTask(this.task);
        this.$emit('taskEdited', this.task);
      }
      this.$root.$emit('bv::hide::modal', 'task-modal');
    },
    async destroy () {
      const type = this.$t(this.task.type);
      const confirmed = await new Promise(resolve => {
        this.$root.$emit('habitica:delete-task-confirm', {
          message: this.$t('sureDeleteType', { type }),
          taskType: type,
          resolve,
        });
      });
      if (!confirmed) return;
      this.destroyTask(this.task);
      this.$emit('taskDestroyed', this.task);
      this.$root.$emit('bv::hide::modal', 'task-modal');
    },
    cancel () {
      this.$root.$emit('bv::hide::modal', 'task-modal');
    },
    onClose () {
      this.newChecklistItem = '';
      this.$emit('cancel');
    },
    async toggleAssignment (memberId) {
      if (this.purpose === 'create') {
        return;
      }
      const assignedIndex = this.assignedMembers.indexOf(memberId);
      if (assignedIndex === -1) {
        await this.$store.dispatch('tasks:unassignTask', {
          taskId: this.task._id,
          userId: memberId,
        });
      } else {
        await this.$store.dispatch('tasks:assignTask', {
          taskId: this.task._id,
          assignedUserIds: [memberId],
        });
      }
    },
    async clearAssignments () {
      if (this.purpose === 'edit') {
        for (const assignedMember of this.assignedMembers) {
          await this.$store.dispatch('tasks:unassignTask', { // eslint-disable-line no-await-in-loop
            taskId: this.task._id,
            userId: assignedMember,
          });
        }
      }
      this.assignedMembers = [];
    },
    focusInput () {
      this.$refs.inputToFocus.focus();
      this.setActiveField('title');
    },
    setActiveField (field) {
      this.activeField = field;
      if (field === 'title') {
        this.textbox = this.$refs.inputToFocus;
      } else {
        this.textbox = this.$refs.notesTextarea;
      }
    },
    titleEnterHandler (e) {
      const ac = this._getActiveAutocomplete();
      if (ac && ac.selected !== null) {
        e.preventDefault();
        ac.makeSelection();
      } else if (ac) {
        ac.cancel();
      }
    },
    selectedAutocomplete (newText, newCaret) {
      if (this.activeField === 'title') {
        this.task.text = newText;
      } else {
        this.task.notes = newText;
      }
      this.$nextTick(() => {
        this.textbox.setSelectionRange(newCaret, newCaret);
        this.textbox.focus();
      });
    },
    async addTag (name) {
      const tagResult = await this.createTag({ name });

      this.task.tags.push(tagResult.id);
    },
    validateValue (path) {
      const value = get(this, path);
      set(this, path, Math.floor(Number(value)));
    },
  },
};
</script>
