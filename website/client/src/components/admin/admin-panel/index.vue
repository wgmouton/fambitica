<template>
  <div class="row standard-page col-12 d-flex justify-content-center">
    <div class="admin-panel-content">
      <h1>{{ $t("adminPanel") }}</h1>
      <form
        class="form-inline"
        @submit.prevent="searchUsers(userIdentifier)"
      >
        <div class="input-group col pl-0 pr-0">
          <input
            v-model="userIdentifier"
            class="form-control"
            type="text"
            :placeholder="'UserID, username, email, or leave blank for your account'"
          >
          <div class="input-group-append">
            <button
              class="btn btn-primary"
              type="button"
              @click="loadUser(userIdentifier)"
            >
              Load User
            </button>
            <button
              class="btn btn-secondary"
              type="button"
              @click="searchUsers(userIdentifier)"
            >
              Search
            </button>
          </div>
        </div>
      </form>
      <div class="create-user-panel mt-4">
        <h2>Create User</h2>
        <form
          class="mt-3"
          @submit.prevent="createUser"
        >
          <div class="form-group">
            <label for="newUserUsername">Username</label>
            <input
              id="newUserUsername"
              v-model.trim="newUser.username"
              class="form-control"
              type="text"
              placeholder="username"
              required
            >
          </div>
          <div class="form-group">
            <label for="newUserEmail">Email</label>
            <input
              id="newUserEmail"
              v-model.trim="newUser.email"
              class="form-control"
              type="email"
              placeholder="email@example.com"
              required
            >
          </div>
          <div class="form-group">
            <label for="newUserPassword">Password</label>
            <input
              id="newUserPassword"
              v-model="newUser.password"
              class="form-control"
              type="password"
              required
            >
          </div>
          <div class="form-group">
            <label for="newUserConfirmPassword">Confirm Password</label>
            <input
              id="newUserConfirmPassword"
              v-model="newUser.confirmPassword"
              class="form-control"
              type="password"
              required
            >
          </div>
          <div
            v-if="createUserError"
            class="text-danger mb-2"
          >
            {{ createUserError }}
          </div>
          <div
            v-if="createUserSuccess"
            class="text-success mb-2"
          >
            {{ createUserSuccess }}
          </div>
          <button
            class="btn btn-primary"
            type="submit"
            :disabled="createUserLoading"
          >
            {{ createUserLoading ? 'Creating...' : 'Create User' }}
          </button>
        </form>
      </div>

      <router-view
        class="mt-3"
        @changeUserIdentifier="changeUserIdentifier"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .uidField {
    min-width: 45ch;
  }

  .input-group-append {
    width:auto;
  }

  .admin-panel-content {
    flex: 0 0 800px;
    max-width: 800px;
  }

  .create-user-panel {
    border: 1px solid #e5e5e5;
    border-radius: 6px;
    padding: 16px;
    background: #fff;
  }
</style>

<script>
import axios from 'axios';
import VueRouter from 'vue-router';
import { mapState } from '@/libs/store';

const { isNavigationFailure, NavigationFailureType } = VueRouter;

export default {
  data () {
    return {
      userIdentifier: '',
      newUser: {
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
      },
      createUserLoading: false,
      createUserError: '',
      createUserSuccess: '',
    };
  },
  computed: {
    ...mapState({ user: 'user.data' }),
  },
  mounted () {
    this.$store.dispatch('common:setTitle', {
      section: this.$t('adminPanel'),
    });
  },
  methods: {
    changeUserIdentifier (newId) {
      // If we've accessed the admin panel from a URL that had a user identifier in it,
      // this method will insert that identifier into the "Load User" form field
      // (useful if we want to re-fetch the user after making changes).
      this.userIdentifier = newId;
    },
    async searchUsers (userIdentifier) {
      if (!userIdentifier || userIdentifier === '') {
        this.loadUser();
        return;
      }
      this.$router.push({
        name: 'adminPanelSearch',
        params: { userIdentifier },
      }).catch(failure => {
        if (isNavigationFailure(failure, NavigationFailureType.duplicated)) {
          this.$router.go();
        }
      });
    },

    async loadUser (userIdentifier) {
      const id = userIdentifier || this.user._id;
      if (this.$router.currentRoute.name === 'adminPanelUser') {
        await this.$router.push({
          name: 'adminPanel',
        });
      }
      await this.$router.push({
        name: 'adminPanelUser',
        params: { userIdentifier: id },
      }).catch(failure => {
        if (isNavigationFailure(failure, NavigationFailureType.duplicated)) {
          this.$router.go();
        }
      });
    },
    async createUser () {
      this.createUserError = '';
      this.createUserSuccess = '';
      if (this.newUser.password !== this.newUser.confirmPassword) {
        this.createUserError = 'Passwords do not match.';
        return;
      }
      this.createUserLoading = true;
      try {
        const response = await axios.post('/api/v4/admin/users', {
          username: this.newUser.username,
          email: this.newUser.email,
          password: this.newUser.password,
          confirmPassword: this.newUser.confirmPassword,
        });
        const createdUser = response.data.data;
        this.createUserSuccess = `User created: ${createdUser.auth?.local?.username || createdUser.profile?.name || createdUser._id}`;
        this.newUser = {
          username: '',
          email: '',
          password: '',
          confirmPassword: '',
        };
      } catch (err) {
        this.createUserError = err.response?.data?.message || 'Unable to create user.';
      } finally {
        this.createUserLoading = false;
      }
    },
  },
};
</script>
