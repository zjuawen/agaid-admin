<template>
  <nav class="site-navbar" :class="'site-navbar--' + navbarLayoutType">
    <div class="site-navbar__header">
      <h1 class="site-navbar__brand" @click="$router.push({ name: 'home' })">
        <a class="site-navbar__brand-lg" href="javascript:;">助农小程序管理平台</a>
        <a class="site-navbar__brand-mini" href="javascript:;">CMS</a>
      </h1>
    </div>
    <div class="site-navbar__body clearfix">
      <el-menu
        class="site-navbar__menu"
        mode="horizontal">
        <el-menu-item class="site-navbar__switch" index="0" @click="sidebarFold = !sidebarFold">
          <icon-svg name="zhedie"></icon-svg>
        </el-menu-item>
      </el-menu>
      <el-menu
        default-active="0"
        class="site-navbar__menu site-navbar__menu--right without-active"
        mode="horizontal">
        <el-submenu index="3">
          <template slot="title">
            <span class="el-dropdown-link">
              <img src="~@/assets/img/avatar.png" style="width: 36px;height: auto;" :alt="userName">&nbsp;&nbsp;{{ userName }}（{{currentRole.roleName||'-'}}）
            </span>
          </template>
          <el-submenu index="3-1" v-if="roleList&&roleList.length>1">
            <template slot="title">切换角色</template>
            <el-menu-item v-for="(item, key) in roleList" :index="'3-1-' + (key+1)" @click="handleChangeRole(item)">{{item.roleName}}</el-menu-item>
          </el-submenu>
          <el-menu-item index="3-2" @click.native="updatePasswordHandle()">修改密码</el-menu-item>
          <el-menu-item index="3-3" @click.native="logoutHandle()">退出</el-menu-item>
        </el-submenu>
        <!-- <el-menu-item class="site-navbar__avatar" index="3">
          <el-dropdown :show-timeout="0" placement="bottom">
            <span class="el-dropdown-link">
              <img src="~@/assets/img/avatar.png" :alt="userName">{{ userName }}
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-if="roleList&&roleList.length>1">
                切换角色
              </el-dropdown-item>
              <el-dropdown-item @click.native="updatePasswordHandle()">修改密码</el-dropdown-item>
              <el-dropdown-item @click.native="logoutHandle()">退出</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </el-menu-item> -->
      </el-menu>
    </div>
    <!-- 弹窗, 修改密码 -->
    <update-password v-if="updatePassowrdVisible" ref="updatePassowrd"></update-password>

  </nav>
</template>

<script>
  import UpdatePassword from './main-navbar-update-password'
  import { clearLoginInfo } from '@/utils'
  export default {
    data () {
      return {
        updatePassowrdVisible: false
      }
    },
    components: {
      UpdatePassword
    },
    computed: {
      navbarLayoutType: {
        get () { return this.$store.state.common.navbarLayoutType }
      },
      sidebarFold: {
        get () { return this.$store.state.common.sidebarFold },
        set (val) { this.$store.commit('common/updateSidebarFold', val) }
      },
      mainTabs: {
        get () { return this.$store.state.common.mainTabs },
        set (val) { this.$store.commit('common/updateMainTabs', val) }
      },
      roleList: {
        get () { return this.$store.state.user.roleList }
      },
      userName: {
        get () { return this.$store.state.user.name }
      },
      currentRole: {
        get () {
          let cur = this.$store.state.user.info.lastRole || '-1'
          let role = this.roleList.filter(val => { return val.alias == cur})
          if (role && role.length > 0) {
            return role[0]
          } else {
            return {}
          }
        }
      }
    },
    methods: {
      // 修改密码
      updatePasswordHandle () {
        this.updatePassowrdVisible = true
        this.$nextTick(() => {
          this.$refs.updatePassowrd.init()
        })
      },
      // 退出
      logoutHandle () {
        this.$confirm(`确定进行[退出]操作?`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          clearLoginInfo()
          this.$router.push({ name: 'login' })
          return
          this.$http({
            url: this.$http.adornUrl('/sys/logout'),
            method: 'post',
            data: this.$http.adornData()
          }).then(({data}) => {
            if (data && data.code === 0) {
              clearLoginInfo()
              this.$router.push({ name: 'login' })
            }
          })
        }).catch(() => {})
      },
      // 切换角色
      handleChangeRole(item) {
        this.$http.request('role_set', item, false).then(({data}) => {
          if (data && data.code === 0) {
            this.$router.replace({name: 'home'})
            window.location.reload()
          } else {
            this.$message.error(data.msg)
          }
        }).catch(() => {})
      }
    }
  }
</script>
