<template>
  <div class="standard-page">
    <div class="d-flex flex-wrap align-items-center mb-4">
      <div class="mr-auto">
        <h1>{{ group.name }}</h1>
      </div>
    </div>
    <div
      v-if="!canReviewTasks"
      class="small-text text-muted"
    >
      {{ $t('reviewNotAuthorized') }}
    </div>
    <div
      v-else
      class="review-panel"
    >
      <div class="d-flex align-items-center mb-2">
        <h2 class="review-title mb-0">{{ $t('reviewCompletions') }}</h2>
      </div>
      <div
        v-if="partyReviewError"
        class="small-text text-danger mb-2"
      >
        {{ partyReviewError }}
      </div>
      <div
        v-if="reviewItems.length === 0"
        class="small-text text-muted"
      >
        {{ $t('noCompletionsToReview') }}
      </div>
      <div
        v-else
        class="review-list"
      >
        <div
          v-for="item in reviewItems"
          :key="item.key"
          class="review-item d-flex align-items-center"
        >
          <div class="review-info">
            <div class="review-task">{{ item.taskText }}</div>
            <div class="review-meta small-text">
              @{{ item.userName }} · {{ item.completedDate }}
              <span v-if="item.source === 'challenge'">
                · {{ $t('challenge') }}: {{ item.challengeName }}
              </span>
            </div>
          </div>
          <button
            v-if="item.canNeedsWork"
            class="btn btn-small btn-secondary ml-auto"
            type="button"
            @click="reviewNeedsWork(item)"
          >
            {{ $t('needsWork') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  @import '@/assets/scss/colors.scss';

  h1 {
    color: $purple-300;
    margin-bottom: 0px;
  }

  .review-panel {
    border: 1px solid $gray-500;
    background: $gray-700;
    border-radius: 6px;
    padding: 12px 16px;
  }

  .review-title {
    font-size: 16px;
    color: $gray-50;
  }

  .review-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .review-item {
    background: $gray-600;
    border-radius: 4px;
    padding: 8px 12px;
  }

  .review-task {
    color: $gray-50;
    font-weight: 600;
  }

  .review-meta {
    color: $gray-100;
  }
</style>

<script>
import moment from 'moment';
import { mapState } from '@/libs/store';

export default {
  props: ['groupId'],
  data () {
    return {
      searchId: '',
      group: {},
      partyReviewItems: [],
      partyReviewLoading: false,
      partyReviewError: '',
    };
  },
  computed: {
    ...mapState({ user: 'user.data' }),
    isParty () {
      return this.$route.path.startsWith('/party');
    },
    canReviewTasks () {
      if (!this.group || this.group.type !== 'party') return false;
      const leaderId = this.group.leader && (this.group.leader._id || this.group.leader);
      const isLeader = leaderId === this.user._id;
      const isParent = this.group.managers && Boolean(this.group.managers[this.user._id]);
      return isLeader || isParent;
    },
    reviewItems () {
      if (!this.canReviewTasks) return [];
      const combined = this.partyReviewItems;
      combined.sort((a, b) => {
        const aDate = a.completedDateRaw ? new Date(a.completedDateRaw) : new Date(0);
        const bDate = b.completedDateRaw ? new Date(b.completedDateRaw) : new Date(0);
        return bDate - aDate;
      });
      return combined.slice(0, 100);
    },
  },
  watch: {
    $route: 'load',
  },
  beforeRouteUpdate (to, from, next) {
    this.$set(this, 'searchId', to.params.groupId);
    next();
  },
  mounted () {
    if (this.$route.path === '/party') this.$router.push('/party/tasks');
    if (this.isParty) this.searchId = 'party';
    if (!this.searchId) this.searchId = this.groupId;
    this.load();

    this.$root.$on('habitica:team-sync', () => {
      this.loadPartyReviewItems();
    });
  },
  methods: {
    async load () {
      if (this.searchId === 'party' && !this.user.party._id) {
        this.$root.$emit('bv::show::modal', 'create-party-modal');
        return;
      }
      if (this.isParty) {
        await this.$store.dispatch('party:getParty', true);
        this.group = this.$store.state.party.data;
        this.$store.dispatch('common:setTitle', {
          section: this.$route.path.startsWith('/group-plans') ? this.$t('groupPlans') : this.$t('guilds'),
          subSection: this.group.name,
        });
      } else {
        const group = await this.$store.dispatch('guilds:getGroup', { groupId: this.searchId });
        this.$set(this, 'group', group);
        this.$store.dispatch('common:setTitle', {
          section: this.$route.path.startsWith('/group-plans') ? this.$t('groupPlans') : this.$t('guilds'),
          subSection: group.name,
        });
      }

      await this.loadPartyReviewItems();
    },
    async loadPartyReviewItems () {
      this.partyReviewItems = [];
      this.partyReviewError = '';
      if (!this.canReviewTasks) return;
      if (!this.group || this.group.type !== 'party') return;

      this.partyReviewLoading = true;
      try {
        const items = await this.$store.dispatch('tasks:getGroupReviewItems', {
          groupId: this.group._id,
        });
        this.partyReviewItems = items.map(item => ({
          ...item,
          completedDate: item.completedDateRaw
            ? moment(item.completedDateRaw).format('M/D/YY h:mm A')
            : '--',
          canNeedsWork: true,
          source: item.source || 'party',
        }));
      } catch (err) {
        this.partyReviewError = err.response?.data?.message || this.$t('error');
      } finally {
        this.partyReviewLoading = false;
      }
    },
    async reviewNeedsWork (item) {
      try {
        if (item.source === 'challenge') {
          await this.$store.dispatch('tasks:needsWorkChallenge', {
            taskId: item.taskId,
            userId: item.userId,
          });
          await this.loadPartyReviewItems();
          return;
        }
        await this.$store.dispatch('tasks:needsWork', {
          taskId: item.taskId,
          userId: item.userId,
        });
        await this.loadPartyReviewItems();
      } catch (err) {
        window.alert(err.response?.data?.message || this.$t('error'));
      }
    },
  },
};
</script>
