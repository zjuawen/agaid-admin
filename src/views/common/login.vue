<template>
    <div class="site-wrapper site-page--login">
        <div class="site-content__wrapper">
            <div class="site-content">
                <div class="login-main">
                    <h3 class="login-title">
                        <!-- <img :src="require('@/assets/img/logo2.png')" /> -->
                    </h3>
                    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" status-icon>
                        <el-form-item prop="userName">
                            <el-input v-model="dataForm.userName" placeholder="用户名">
                                <IconSvg class="icon" slot="prefix" name="user"/>
                            </el-input>
                        </el-form-item>
                        <el-form-item prop="password">
                            <el-input v-model="dataForm.password" type="password" placeholder="登录密码">
                                <IconSvg class="icon" slot="prefix" name="pwd"/>
                            </el-input>
                        </el-form-item>
                        
                        <div class="flex" style="margin-bottom: 22px;">
                            <el-checkbox class="remember" v-model="remember">记住密码</el-checkbox>
                        </div>
                        <el-form-item>
                            <el-button class="login-btn-submit" type="primary" @click="dataFormSubmit()" :loading="loading">登录</el-button>
                        </el-form-item>
                        <div v-if="isError" class="err-msg">{{errMsg}}</div>
                    </el-form>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    import { getUUID } from '@/utils'
    export default {
        data () {
            return {
                loading: false,
                dataForm: {
                    userName: '',
                    password: '',
                    uuid: '',
                    captcha: ''
                },
                dataRule: {
                    userName: [
                        { required: true, message: '用户名不能为空', trigger: 'blur' }
                    ],
                    password: [
                        { required: true, message: '登录密码不能为空', trigger: 'blur' }
                    ],
                    // captcha: [
                    //     { required: true, message: '验证码不能为空', trigger: 'blur' }
                    // ]
                },
                captchaPath: '',
                isError: false,
                errMsg: '',
                remember: false
            }
        },
        created () {
            // this.getCaptcha()
            if (this.$route.params) {
                this.isError = this.$route.params.isError || false
                this.errMsg = this.$route.params.msg
            }
        },
        methods: {
            // 提交表单
            dataFormSubmit () {
                this.$refs['dataForm'].validate((valid) => {
                    if (valid) {
                        this.loading = true
                        let params = {identifier: this.dataForm.userName,  password: this.dataForm.password}
                        this.$http.request('login', params, false, true).then(({data}) => {
                            if (data && data.jwt) {
                                this.$cookie.set('AGAID_WEB_TOKEN', data.jwt)
                                sessionStorage.setItem("AGAID_WEB_TOKEN", data.jwt)
                                this.$router.replace({ name: 'home' })
                            } else {
                                // this.getCaptcha()
                                this.$message.error(data.message)
                            }
                        }).finally(() => {
                            this.$set(this, 'loading', false)
                        })
                    }
                })
            },
            // 获取验证码
            getCaptcha () {
                this.dataForm.uuid = getUUID()
                this.captchaPath = this.$http.adornUrl(`/captcha.jpg?uuid=${this.dataForm.uuid}`)
            }
        }
    }
</script>

<style lang="scss">
  .site-wrapper.site-page--login {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    min-height: 500px;
    overflow: hidden;
    &:before {
      position: fixed;
      top: 0;
      left: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
      content: "";
      background-image: url(~@/assets/img/login_bg.jpg);
      background-size: cover;
    }
    .site-content__wrapper {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      padding: 0;
      margin: 0;
      overflow-x: hidden;
      overflow-y: auto;
      background-color: transparent;
    }
    .site-content {
      min-height: 100%;
    }
    .brand-info {
      margin: 220px 100px 0 90px;
      color: #fff;
    }
    .brand-info__text {
      margin:  0 0 22px 0;
      font-size: 48px;
      font-weight: 400;
      text-transform : uppercase;
    }
    .brand-info__intro {
      margin: 10px 0;
      font-size: 16px;
      line-height: 1.58;
      opacity: .6;
    }
    .login-main {
      position: absolute;
      width: 384px;
      background-color: #ffffff;
      border-radius: 10px;
      padding: 32px;
      top: 50%;
      left: 50%;
      transform: translate(-50%,-50%);
    }
    .login-title {
      font-size: 16px;
      margin-top: 0;
      text-align: center;
      margin-bottom: 30px;
      &>img { width: 120px;}
    }
    .login-captcha {
        height: 45px;
        margin-top: 1px;
      overflow: hidden;
      > img {
        width: 100%;
        height: 100%;
        cursor: pointer;
      }
    }
    .login-btn-submit {
      width: 100%;
        height: 48px;
        background-color: #45C570;
        border-radius: 8px;
    }

    .el-input {
        &__prefix {
            padding: 6px 5px 6px 15px;
            .icon { vertical-align: middle; }
        }
        &__inner { height: 47px;padding-left: 45px;}
    }
    .remember {
        .el-checkbox {
            &__label { color: #747474;}
        }        
    }
    .forget {
        color: #1074bc;
        text-decoration-line: none;
    }
    .err-msg {
        text-align: center;
        font-size: 12px;
        color: #fa4d47;
    }
  }
</style>
