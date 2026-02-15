<template>
  <div>
    <b-modal
      id="custom-quest-modal"
      modal-class="custom-quest-modal"
      size="lg"
      :hide-footer="true"
      :title="$t('customQuestModalTitle')"
      @show="onShow"
    >
      <form @submit.prevent="submit">
        <div class="form-group">
          <label for="custom-quest-title">{{ $t('customQuestTitle') }}</label>
          <input
            id="custom-quest-title"
            v-model.trim="quest.text"
            class="form-control"
            type="text"
            required
          >
        </div>

        <div class="form-group">
          <label for="custom-quest-notes">{{ $t('customQuestNotes') }}</label>
          <textarea
            id="custom-quest-notes"
            v-model.trim="quest.notes"
            class="form-control"
            rows="3"
          ></textarea>
        </div>

        <div class="form-group">
          <label for="custom-quest-completion">{{ $t('customQuestCompletion') }}</label>
          <input
            id="custom-quest-completion"
            v-model.trim="quest.completion"
            class="form-control"
            type="text"
          >
        </div>

        <div class="form-group">
          <label>{{ $t('customQuestImage') }}</label>
          <div class="d-flex align-items-center">
            <input
              v-model.trim="quest.image"
              class="form-control mr-2"
              type="text"
              placeholder="https://"
            >
            <button
              class="btn btn-secondary"
              type="button"
              @click="openImagePicker({ type: 'quest' })"
            >
              {{ $t('selectImage') }}
            </button>
          </div>
          <div v-if="quest.image" class="image-preview mt-2">
            <img :src="quest.image" alt="">
          </div>
        </div>

        <div class="form-group">
          <label class="d-block">{{ $t('customQuestType') }}</label>
          <div class="d-flex align-items-center">
            <label class="mr-3 mb-0">
              <input
                v-model="questType"
                type="radio"
                value="boss"
                class="mr-1"
              >
              {{ $t('customQuestBoss') }}
            </label>
            <label class="mb-0">
              <input
                v-model="questType"
                type="radio"
                value="collect"
                class="mr-1"
              >
              {{ $t('customQuestCollect') }}
            </label>
          </div>
        </div>

        <div v-if="questType === 'boss'" class="quest-type-section">
          <div class="form-row">
            <div class="form-group col-md-6">
              <label for="custom-quest-boss-name">{{ $t('customQuestBossName') }}</label>
              <input
                id="custom-quest-boss-name"
                v-model.trim="quest.boss.name"
                class="form-control"
                type="text"
                required
              >
            </div>
            <div class="form-group col-md-3">
              <label for="custom-quest-boss-hp">{{ $t('customQuestBossHp') }}</label>
              <input
                id="custom-quest-boss-hp"
                v-model.number="quest.boss.hp"
                class="form-control"
                type="number"
                min="1"
              >
            </div>
            <div class="form-group col-md-3">
              <label for="custom-quest-boss-str">{{ $t('customQuestBossStr') }}</label>
              <input
                id="custom-quest-boss-str"
                v-model.number="quest.boss.str"
                class="form-control"
                type="number"
                min="0"
              >
            </div>
          </div>
        </div>

        <div v-else class="quest-type-section">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <h5 class="mb-0">{{ $t('customQuestCollectItems') }}</h5>
            <button
              class="btn btn-link"
              type="button"
              @click="addCollectItem"
            >
              {{ $t('addCollectItem') }}
            </button>
          </div>
          <div
            v-for="(item, index) in collectItems"
            :key="`collect-${index}`"
            class="collect-item mb-3"
          >
            <div class="form-row">
              <div class="form-group col-md-5">
                <label :for="`collect-name-${index}`">{{ $t('customQuestItemName') }}</label>
                <input
                  :id="`collect-name-${index}`"
                  v-model.trim="item.text"
                  class="form-control"
                  type="text"
                  required
                >
              </div>
              <div class="form-group col-md-2">
                <label :for="`collect-count-${index}`">{{ $t('customQuestItemCount') }}</label>
                <input
                  :id="`collect-count-${index}`"
                  v-model.number="item.count"
                  class="form-control"
                  type="number"
                  min="1"
                >
              </div>
              <div class="form-group col-md-5">
                <label>{{ $t('customQuestItemImage') }}</label>
                <div class="d-flex align-items-center">
                  <input
                    v-model.trim="item.image"
                    class="form-control mr-2"
                    type="text"
                    placeholder="https://"
                  >
                  <button
                    class="btn btn-secondary"
                    type="button"
                    @click="openImagePicker({ type: 'collect', index })"
                  >
                    {{ $t('selectImage') }}
                  </button>
                </div>
                <div v-if="item.image" class="image-preview mt-2">
                  <img :src="item.image" alt="">
                </div>
              </div>
            </div>
            <button
              class="btn btn-link text-danger p-0"
              type="button"
              @click="removeCollectItem(index)"
            >
              {{ $t('delete') }}
            </button>
          </div>
        </div>

        <div class="quest-rewards mt-3">
          <h5>{{ $t('customQuestRewards') }}</h5>
          <div class="form-row">
            <div class="form-group col-md-3">
              <label for="custom-quest-gp">{{ $t('customQuestGold') }}</label>
              <input
                id="custom-quest-gp"
                v-model.number="quest.drop.gp"
                class="form-control"
                type="number"
                min="0"
              >
            </div>
            <div class="form-group col-md-3">
              <label for="custom-quest-exp">{{ $t('customQuestExp') }}</label>
              <input
                id="custom-quest-exp"
                v-model.number="quest.drop.exp"
                class="form-control"
                type="number"
                min="0"
              >
            </div>
          </div>

          <div class="d-flex align-items-center justify-content-between mb-2">
            <h6 class="mb-0">{{ $t('customQuestRewardItems') }}</h6>
            <button
              class="btn btn-link"
              type="button"
              @click="addRewardItem"
            >
              {{ $t('addRewardItem') }}
            </button>
          </div>
          <div
            v-for="(reward, index) in rewardItems"
            :key="`reward-${index}`"
            class="reward-item mb-3"
          >
            <div class="form-row">
              <div class="form-group col-md-6">
                <label :for="`reward-name-${index}`">{{ $t('customQuestRewardName') }}</label>
                <input
                  :id="`reward-name-${index}`"
                  v-model.trim="reward.text"
                  class="form-control"
                  type="text"
                >
              </div>
              <div class="form-group col-md-6">
                <label>{{ $t('customQuestRewardImage') }}</label>
                <div class="d-flex align-items-center">
                  <input
                    v-model.trim="reward.image"
                    class="form-control mr-2"
                    type="text"
                    placeholder="https://"
                  >
                  <button
                    class="btn btn-secondary"
                    type="button"
                    @click="openImagePicker({ type: 'reward', index })"
                  >
                    {{ $t('selectImage') }}
                  </button>
                </div>
                <div v-if="reward.image" class="image-preview mt-2">
                  <img :src="reward.image" alt="">
                </div>
              </div>
            </div>
            <button
              class="btn btn-link text-danger p-0"
              type="button"
              @click="removeRewardItem(index)"
            >
              {{ $t('delete') }}
            </button>
          </div>
        </div>

        <div v-if="submitError" class="text-danger mb-3">
          {{ submitError }}
        </div>

        <div class="d-flex justify-content-end mt-4">
          <button
            class="btn btn-secondary mr-2"
            type="button"
            @click="close"
          >
            {{ $t('cancel') }}
          </button>
          <button
            class="btn btn-primary"
            type="submit"
            :disabled="submitting"
          >
            {{ $t('create') }}
          </button>
        </div>
      </form>
    </b-modal>

    <b-modal
      id="quest-image-picker"
      modal-class="quest-image-picker-modal"
      :hide-footer="true"
      :title="$t('selectImage')"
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
            :placeholder="$t('filterImages')"
            :aria-label="$t('filterImages')"
          >
        </div>
        <div v-if="imageUploadError" class="text-danger mb-2">
          {{ imageUploadError }}
        </div>
        <div v-if="imageItems.length === 0" class="text-muted">
          {{ $t('noImagesFound') }}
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

<script>
import axios from 'axios';
import { mapState } from '@/libs/store';

export default {
  props: ['group'],
  data () {
    return {
      questType: 'boss',
      quest: {
        text: '',
        notes: '',
        completion: '',
        image: '',
        boss: {
          name: '',
          hp: 50,
          str: 1,
        },
        drop: {
          gp: 0,
          exp: 0,
        },
      },
      collectItems: [
        {
          text: '',
          count: 10,
          image: '',
        },
      ],
      rewardItems: [],
      imageItems: [],
      imageFilter: '',
      imageUploadError: '',
      imageTarget: null,
      submitError: '',
      submitting: false,
    };
  },
  computed: {
    ...mapState({ user: 'user.data' }),
    filteredImageItems () {
      const filter = this.imageFilter.trim().toLowerCase();
      if (!filter) return this.imageItems;
      return this.imageItems.filter(item => item.key.toLowerCase().includes(filter));
    },
  },
  methods: {
    onShow () {
      this.submitError = '';
    },
    close () {
      this.$root.$emit('bv::hide::modal', 'custom-quest-modal');
    },
    resetForm () {
      this.questType = 'boss';
      this.quest = {
        text: '',
        notes: '',
        completion: '',
        image: '',
        boss: {
          name: '',
          hp: 50,
          str: 1,
        },
        drop: {
          gp: 0,
          exp: 0,
        },
      };
      this.collectItems = [
        {
          text: '',
          count: 10,
          image: '',
        },
      ];
      this.rewardItems = [];
      this.imageTarget = null;
      this.imageFilter = '';
      this.imageUploadError = '';
    },
    addCollectItem () {
      this.collectItems.push({
        text: '',
        count: 10,
        image: '',
      });
    },
    removeCollectItem (index) {
      this.collectItems.splice(index, 1);
      if (this.collectItems.length === 0) {
        this.addCollectItem();
      }
    },
    addRewardItem () {
      this.rewardItems.push({
        text: '',
        image: '',
      });
    },
    removeRewardItem (index) {
      this.rewardItems.splice(index, 1);
    },
    async openImagePicker (target) {
      this.imageTarget = target;
      this.imageUploadError = '';
      this.imageFilter = '';
      await this.fetchImageItems();
      this.$root.$emit('bv::show::modal', 'quest-image-picker');
    },
    async fetchImageItems () {
      try {
        const response = await axios.get('/api/v4/media/quests');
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
        const sign = await axios.post('/api/v4/media/quests/sign-upload', {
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
        this.applyImageUrl(publicUrl);
        await this.fetchImageItems();
        this.$root.$emit('bv::hide::modal', 'quest-image-picker');
      } catch (err) {
        this.imageUploadError = err.response?.data?.message || 'Upload failed.';
      } finally {
        if (this.$refs.imageUploadInput) this.$refs.imageUploadInput.value = '';
      }
    },
    selectImage (url) {
      this.applyImageUrl(url);
      this.$root.$emit('bv::hide::modal', 'quest-image-picker');
    },
    applyImageUrl (url) {
      if (!this.imageTarget) return;
      if (this.imageTarget.type === 'quest') {
        this.quest.image = url;
        return;
      }
      if (this.imageTarget.type === 'collect') {
        const item = this.collectItems[this.imageTarget.index];
        if (item) this.$set(item, 'image', url);
        return;
      }
      if (this.imageTarget.type === 'reward') {
        const reward = this.rewardItems[this.imageTarget.index];
        if (reward) this.$set(reward, 'image', url);
      }
    },
    slugify (value) {
      return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    },
    buildCollectMap () {
      const collectMap = {};
      const usedKeys = new Set();
      this.collectItems.forEach((item, index) => {
        const text = (item.text || '').trim();
        if (!text) return;
        const count = Number(item.count) > 0 ? Number(item.count) : 1;
        let key = this.slugify(text) || `item-${index + 1}`;
        let suffix = 1;
        while (usedKeys.has(key)) {
          suffix += 1;
          key = `${key}-${suffix}`;
        }
        usedKeys.add(key);
        collectMap[key] = {
          text,
          count,
          image: item.image || undefined,
        };
      });
      return collectMap;
    },
    buildCustomRewards () {
      return this.rewardItems
        .map(reward => ({
          text: (reward.text || '').trim(),
          image: reward.image || '',
        }))
        .filter(reward => reward.text || reward.image);
    },
    async submit () {
      if (this.submitting) return;
      this.submitError = '';
      if (!this.quest.text.trim()) {
        this.submitError = this.$t('customQuestValidationError');
        return;
      }
      if (this.questType === 'boss' && !this.quest.boss.name.trim()) {
        this.submitError = this.$t('customQuestValidationError');
        return;
      }
      if (this.questType === 'collect') {
        const hasItems = this.collectItems.some(item => (item.text || '').trim());
        if (!hasItems) {
          this.submitError = this.$t('customQuestValidationError');
          return;
        }
      }

      const payload = {
        key: 'custom',
        text: this.quest.text.trim(),
        notes: this.quest.notes || '',
        completion: this.quest.completion || '',
        image: this.quest.image || '',
        drop: {
          gp: Number(this.quest.drop.gp) || 0,
          exp: Number(this.quest.drop.exp) || 0,
          items: [],
          custom: this.buildCustomRewards(),
        },
      };

      if (this.questType === 'boss') {
        payload.boss = {
          name: this.quest.boss.name.trim() || this.quest.text.trim(),
          hp: Number(this.quest.boss.hp) > 0 ? Number(this.quest.boss.hp) : 50,
          str: Number(this.quest.boss.str) || 0,
        };
      } else {
        payload.collect = this.buildCollectMap();
      }

      this.submitting = true;
      try {
        const groupId = this.group?._id || this.user.party._id;
        await axios.post(`/api/v4/groups/${groupId}/quests/custom`, payload);
        await this.$store.dispatch('party:getParty', true);
        this.close();
        this.resetForm();
      } catch (err) {
        this.submitError = err.response?.data?.message || this.$t('customQuestValidationError');
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>

<style lang="scss">
  @import '@/assets/scss/colors.scss';

  #quest-image-picker,
  .quest-image-picker-modal {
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

  .custom-quest-modal {
    .image-preview img {
      max-width: 220px;
      max-height: 220px;
      border-radius: 6px;
      object-fit: contain;
    }
  }
</style>

<style scoped lang="scss">
  @import '@/assets/scss/colors.scss';

  .quest-type-section {
    padding: 0.5rem 0.75rem;
    border: 1px solid $gray-500;
    border-radius: 6px;
    background: $gray-700;
  }

  .collect-item,
  .reward-item {
    border-bottom: 1px solid $gray-500;
    padding-bottom: 0.75rem;
  }
</style>
