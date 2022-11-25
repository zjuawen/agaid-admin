<template>
    <div class="mod-role">
        <el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList(true)">
            <el-form-item>
                <el-input v-model="dataForm.roleName" placeholder="角色名称" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-button @click="getDataList(true)">查询</el-button>
                <el-button type="primary" @click="addOrUpdateHandle()">新增</el-button>
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column
                prop="id"
                header-align="center"
                align="center"
                width="80"
                label="ID">
            </el-table-column>
            <el-table-column
                prop="roleName"
                header-align="center"
                align="center"
                label="角色名称">
            </el-table-column>
            <el-table-column
                prop="remark"
                header-align="center"
                align="center"
                label="备注">
            </el-table-column>
            <el-table-column header-align="center" align="center" width="180" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column
                fixed="right"
                header-align="center"
                align="center"
                width="200"
                label="操作">
                <template slot-scope="scope">
                    <el-button type="text" size="small" @click="handleShowRoleUser(scope.row.id)">角色成员</el-button>
                    <el-button v-if="scope.row.editable||userInfo.supper" type="text" size="small" @click="addOrUpdateHandle(scope.row.id)">修改</el-button>
                    <el-button v-if="scope.row.editable" type="text" size="small" @click="deleteHandle(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination
            @size-change="sizeChangeHandle"
            @current-change="currentChangeHandle"
            :current-page="pageIndex"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pageSize"
            :total="totalPage"
            layout="total, sizes, prev, pager, next, jumper">
        </el-pagination>
        <!-- 弹窗, 新增 / 修改 -->
        <add-or-update v-if="addOrUpdateVisible" ref="addOrUpdate" @refreshDataList="getDataList"></add-or-update>

        <el-drawer
            title="角色成员"
            direction="rtl"
            size="50%"
            :visible.sync="showDrawer">
            <div class="flex flex-col h-full wl-padding-bottom-sm wl-padding-left-sm">
                <el-form :inline="true" :model="dataForm" @keyup.enter.native="getUserList()">
                    <el-form-item>
                        <el-input v-model="userParams.userName" placeholder="用户名" clearable></el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-button @click="getUserList()">查询</el-button>
                    </el-form-item>
                </el-form>
                <div class="flex-main" style="overflow-y: auto;">
                    <el-table
                        :data="userList"
                        border
                        v-loading="userParams.loading"
                        style="width: 100%;">
                        <el-table-column
                            prop="id"
                            header-align="center"
                            align="center"
                            width="180"
                            label="ID">
                        </el-table-column>
                        <el-table-column
                            prop="username"
                            header-align="center"
                            align="center"
                            label="用户名">
                        </el-table-column>
                        <el-table-column
                            prop="email"
                            header-align="center"
                            align="center"
                            label="邮箱">
                        </el-table-column>
                        <el-table-column prop="status" header-align="center" align="center" label="状态">
                            <template slot-scope="scope">
                                <el-tag v-if="scope.row.blocked === 1" size="small" type="danger">禁用</el-tag>
                                <el-tag v-else size="small">正常</el-tag>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>
                <el-pagination
                    :current-page="userParams.page"
                    :page-size="userParams.size"
                    :total="userParams.total"
                    @current-change="userCurrentChangeHandle"
                    layout="total, prev, pager, next">
                </el-pagination>
            </div>
        </el-drawer>
    </div>
</template>

<script>
import { base } from '@/mixins/base'
import AddOrUpdate from './role-add-or-update'
export default {
    mixins: [ base ],
    data () {
        return {
            dataForm: {
                roleName: ''
            },
            dataList: [],
            pageIndex: 1,
            pageSize: 10,
            totalPage: 0,
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false,
            showDrawer: false,
            userParams: {
                roleId: '',
                loading: false,
                total: 0,
                page: 1,
                size: 15,
                userName: ''
            },
            userList: []
        }
    },
    computed: {
        userInfo: {
            get () { return this.$store.state.user.info }
        }
    },
    components: {
        AddOrUpdate
    },
    activated () {
        this.getDataList()
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
            this.dataListLoading = true
            if (isReload) {
                this.pageIndex = 1
            }
            let params = {_start: (this.pageIndex-1)*this.pageSize, _limit: this.pageSize }
            if (this.dataForm.roleName) {
                params['roleName_contains'] = this.dataForm.roleName
            }
            this.$http.request('sys_role_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                    // this.totalPage = data.page.totalCount
                } else {
                    this.dataList = []
                    // this.totalPage = 0
                }
                this.dataListLoading = false
            })
        },
        // 每页数
        sizeChangeHandle (val) {
            this.pageSize = val
            this.getDataList(true)
        },
        // 当前页
        currentChangeHandle (val) {
            this.pageIndex = val
            this.getDataList()
        },
        // 多选
        selectionChangeHandle (val) {
            this.dataListSelections = val
        },
        // 新增 / 修改
        addOrUpdateHandle (id) {
            this.addOrUpdateVisible = true
            this.$nextTick(() => {
                this.$refs.addOrUpdate.init(id)
            })
        },
        // 删除
        deleteHandle (row) {
            this.$confirm(`确定要删除角色[${row.roleName}]吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['sys_role_delete', row.id], {}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message({
                            message: '操作成功',
                            type: 'success',
                            duration: 1500,
                            onClose: () => {
                                this.getDataList()
                            }
                        })
                    } else {
                        this.$message.error(data.msg)
                    }
                })
            }).catch(() => {})
        },
        // 角色成员
        handleShowRoleUser(roleId) {
            this.userParams.roleId = roleId
            this.getUserList()
            this.showDrawer = true
        },
        // 当前页
        userCurrentChangeHandle (val) {
            this.userParams.page = val
            this.getUserList()
        },
        // 获取数据列表
        getUserList () {
            this.userList = []
            this.userParams.loading = true
            let params = {
                _start: (this.userParams.page-1)*this.userParams.size, 
                _limit: this.userParams.size, 
                menuRole: this.userParams.roleId
            }
            if (this.userParams.userName) {
                params['username_contains'] = this.userParams.userName
            }
            this.$http.request('sys_users', params, false, true).then(({data}) => {
                if (data) {
                    this.userList = data
                    // this.userParams.total = data.page.totalCount
                } else {
                    this.userList = []
                    // this.userParams.total = 0
                }
            }).finally(() => {
                this.$set(this.userParams, 'loading', false)
            })
        },
    }
}
</script>
