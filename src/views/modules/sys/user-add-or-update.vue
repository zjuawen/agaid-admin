<template>
    <el-dialog
        :title="!dataForm.id ? '新增' : '修改'"
        :close-on-click-modal="false"
        :visible.sync="visible">
        <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="80px">
            <el-form-item label="用户名" prop="username">
                <el-input v-model="dataForm.username" placeholder="登录帐号"></el-input>
            </el-form-item>
            <el-form-item label="密码" prop="password" :class="{ 'is-required': !dataForm.id }">
                <el-input v-model="dataForm.password" type="password" placeholder="密码"></el-input>
            </el-form-item>
            <el-form-item label="确认密码" prop="comfirmPassword" :class="{ 'is-required': !dataForm.id }">
                <el-input v-model="dataForm.comfirmPassword" type="password" placeholder="确认密码"></el-input>
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
                <el-input v-model="dataForm.email" placeholder="邮箱"></el-input>
            </el-form-item>
            <el-form-item label="关联专家">
                <el-select
                    class="w-full"
                    v-model="dataForm.professor"
                    filterable
                    remote
                    clearable
                    reserve-keyword
                    placeholder="输入名称搜索并选择专家"
                    :remote-method="handleFetchProfessor"
                    :loading="professorLoading">
                    <el-option
                        v-for="item in professorList"
                        :key="item.id"
                        :label="item.name||item.description"
                        :value="item.id">
                    </el-option>
                </el-select>
            </el-form-item>
            <el-form-item label="关联用户">
                <el-select
                    class="w-full"
                    v-model="dataForm.customer"
                    filterable
                    remote
                    clearable
                    reserve-keyword
                    placeholder="输入昵称搜索并选择微信小程序用户"
                    :remote-method="handleFetchCustomer"
                    :loading="customerLoading">
                    <el-option
                        v-for="item in customerList"
                        :key="item.id"
                        :label="item.nickname"
                        :value="item.id">
                        <div class="flex flex-ai-center">
                            <el-image 
                                v-if="item.avatar"
                                class="box-round wl-margin-right-sm"
                                style="float: left;width: 30px; height: 30px"
                                fit="cover"
                                :src="item.avatar" />
                            <div class="flex-main text-h4">{{item.nickname}}</div>
                        </div>
                    </el-option>
                </el-select>
            </el-form-item>
            <!-- <el-form-item label="手机号" prop="mobile">
                <el-input v-model="dataForm.mobile" placeholder="手机号"></el-input>
            </el-form-item> -->
            <el-form-item label="角色" size="mini" prop="menuRole">
                <el-radio-group v-model="dataForm.menuRole">
                    <el-radio v-for="role in roleList" :key="role.id" :label="role.id">{{ role.roleName }}</el-radio>
                </el-radio-group>
            </el-form-item>
            <el-form-item label="状态" size="mini" prop="status">
                <el-radio-group v-model="dataForm.blocked">
                    <el-radio :label="0">正常</el-radio>
                    <el-radio :label="1">禁用</el-radio>
                </el-radio-group>
            </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
            <el-button @click="visible = false">取消</el-button>
            <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
        </span>
    </el-dialog>
</template>

<script>
import { isEmail, isMobile } from '@/utils/validate'
export default {
    data () {
        var validatePassword = (rule, value, callback) => {
            if (!this.dataForm.id && !/\S/.test(value)) {
                callback(new Error('密码不能为空'))
            } else {
                callback()
            }
        }
        var validateComfirmPassword = (rule, value, callback) => {
            if (!this.dataForm.id && !/\S/.test(value)) {
                callback(new Error('确认密码不能为空'))
            } else if (this.dataForm.password !== value) {
                callback(new Error('确认密码与密码输入不一致'))
            } else {
                callback()
            }
        }
        var validateEmail = (rule, value, callback) => {
            if (!isEmail(value)) {
                callback(new Error('邮箱格式错误'))
            } else {
                callback()
            }
        }
        var validateMobile = (rule, value, callback) => {
            if (!isMobile(value)) {
                callback(new Error('手机号格式错误'))
            } else {
                callback()
            }
        }
        return {
            visible: false,
            professorLoading: false,
            professorList: [],
            customerLoading: false,
            customerList: [],
            roleList: [],
            dataForm: {
                id: 0,
                role: 3,
                username: '',
                password: '',
                comfirmPassword: '',
                email: '',
                menuRole: null,
                professor: null,
                customer: null,
                blocked: 0
            },
            dataRule: {
                username: [
                    { required: true, message: '用户名不能为空', trigger: 'blur' }
                ],
                password: [
                    { validator: validatePassword, trigger: 'blur' }
                ],
                comfirmPassword: [
                    { validator: validateComfirmPassword, trigger: 'blur' }
                ],
                email: [
                    { required: true, message: '邮箱不能为空', trigger: 'blur' },
                    { validator: validateEmail, trigger: 'blur' }
                ],
                menuRole: [
                    { required: true, message: '请选择角色', trigger: 'blur' }
                ],
                // mobile: [
                //   { required: true, message: '手机号不能为空', trigger: 'blur' },
                //   { validator: validateMobile, trigger: 'blur' }
                // ]
            }
        }
    },
    methods: {
        init (id) {
            this.dataForm.id = id || 0
            this.handleFetchProfessor('')
            this.handleFetchCustomer('')
            this.$http.request('sys_role_list', {}, false, true).then(({data}) => {
                this.roleList = data || []
            }).then(() => {
                this.visible = true
                this.$nextTick(() => {
                    this.$refs['dataForm'].resetFields()
                })
            }).then(() => {
                if (this.dataForm.id) {
                    this.$http.request(['sys_users_info', this.dataForm.id], {}, false, true).then(({data}) => {
                        if (data) {
                            this.dataForm.username = data.username
                            this.dataForm.email = data.email
                            this.dataForm.menuRole = data.menuRole.id
                            this.dataForm.blocked = data.blocked ? 1 : 0
                            if (data.professor && data.professor.id) {
                                this.dataForm.professor = data.professor.id
                            }
                            if (data.customer && data.customer.id) {
                                this.dataForm.customer = data.customer.id
                            }
                        }
                    })
                }
            })
        },
        // 获取专家
        handleFetchProfessor(keyword) {
            this.professorLoading = true
            let params = { state: 1, _start: 0, _limit: 20 }
            if (keyword) {
                params['name_contains'] = keyword
            }
            this.$http.request('professors_list', params, false, true).then(({data}) => {
                if (data && data.length > 0) {
                    this.professorList = data
                } else {
                    this.professorList = []
                }
            }).finally(() => {
                this.$set(this, 'professorLoading', false)
            })
        },
        // 获取小程序用户
        handleFetchCustomer(keyword) {
            this.customerLoading = true
            let params = { _start: 0, _limit: 20 }
            if (keyword) {
                params['nickname_contains'] = keyword
            }
            this.$http.request('customers_list', params, false, true).then(({data}) => {
                if (data && data.length > 0) {
                    this.customerList = data
                } else {
                    this.customerList = []
                }
            }).finally(() => {
                this.$set(this, 'customerLoading', false)
            })
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = {
                        'username': this.dataForm.username,
                        'password': this.dataForm.password,
                        'email': this.dataForm.email,
                        'blocked': this.dataForm.blocked,
                        'menuRole': this.dataForm.menuRole,
                        'role': 3
                    }
                    if (this.dataForm.professor && this.dataForm.professor.id) {
                        submitData.professor = this.dataForm.professor.id
                    } else if (this.dataForm.professor) {
                        submitData.professor = this.dataForm.professor
                    } else {
                        submitData.professor = null
                    }
                    if (this.dataForm.customer && this.dataForm.customer.id) {
                        submitData.customer = this.dataForm.customer.id
                    } else if (this.dataForm.customer) {
                        submitData.customer = this.dataForm.customer
                    } else {
                        submitData.customer = null
                    }
                    if (this.dataForm.id) {
                        this.$http.request(['sys_users_update', this.dataForm.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message({
                                    message: '操作成功',
                                    type: 'success',
                                    duration: 1500,
                                    onClose: () => {
                                        this.visible = false
                                        this.$emit('refreshDataList')
                                    }
                                })
                            } else {
                                this.$message.error(data.msg)
                            }
                        }).catch(error => {
                            // 处理请求异常
                            console.log(error)
                            if (error.data && error.data.message && error.data.message[0].messages) {
                                this.$message.error(error.data.message[0].messages[0].message)
                            } else {
                                this.$message.error('更新用户失败，请稍后重试')
                            }
                        })
                    } else {
                        this.$http.request('sys_users_save', submitData, false, true).then(({data}) => {
                            console.log(data)
                            if (data && data.user) {
                                this.$message({
                                    message: '操作成功',
                                    type: 'success',
                                    duration: 1500,
                                    onClose: () => {
                                        this.visible = false
                                        this.$emit('refreshDataList')
                                    }
                                })
                            } else {
                                // 处理后端返回的错误信息
                                if (data && data[0] && data[0].message) {
                                    this.$message.error(data[0].message)
                                } else {
                                    this.$message.error('创建用户失败')
                                }
                            }
                        }).catch(error => {
                            // 处理请求异常
                            if (error.data && error.data.message) {
                                this.$message.error(error.data.message[0].message)
                            } else {
                                this.$message.error('创建用户失败，请稍后重试')
                            }
                        })
                    }
                }
            })
        }
    }
}
</script>
