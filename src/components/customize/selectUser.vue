<template>
    <el-drawer custom-class="select-drawer" title="选择用户" :visible.sync="isShow" direction="rtl" size="60%" @opened="handleOpen" @closed="handleClosed">
        <div class="wl-padding-horizontal-xs h-full flex flex-col">
            <el-form ref="searchViewer" :inline="true" size="small" @submit.native.prevent>
                <el-form-item>
                    <el-input v-model="query.username" placeholder="用户名" clearable @keyup.enter.native="fetchUserList(true)"></el-input>
                </el-form-item>
                <el-form-item>
                    <SelectOrgan type="name" v-model="query.deptName" placeholder="部门"></SelectOrgan>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="fetchUserList(true)">查询</el-button>
                </el-form-item>
            </el-form>
            <div ref="tableViewer" class="flex-main">
                <el-checkbox-group v-model="checkedIds">
                    <el-table 
                        :height="tableHeight"
                        class="w-full"
                        border
                        :data="userList">
                        <el-table-column prop="userId" label="ID" align="left" width="200">
                            <template slot-scope="scope">
                                <el-checkbox v-if="type=='multi'" :label="scope.row.userId" @change="handleRowChecked($event, scope.row)">{{scope.row.userId}}</el-checkbox>
                                <span v-else>{{scope.row.userId}}</span>
                            </template>
                        </el-table-column>
                        <el-table-column prop="username" label="用户名" align="center" />
                        <el-table-column prop="deptName" label="部门" align="center" />
                        <el-table-column prop="positionName" label="岗位" align="center" />
                        <el-table-column prop="mobile" label="手机号" align="center"  />
                        <el-table-column v-if="type=='single'" label="操作" align="right" width="80">
                            <template slot-scope="scope">
                                <el-button type="text" size="mini" @click="handleSelectedUser(scope.row)"><i class="el-icon-plus"></i>&nbsp;选择</el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </el-checkbox-group>
            </div>
            <div ref="pageViewer" class="flex flex-ai-center wl-margin-bottom-lg">
                <div v-if="type=='multi'" style="margin-top: 15px;">                    
                    <el-button type="primary" size="small" @click="handleConfirm">确定选择&nbsp;<i class="el-icon-d-arrow-right"></i></el-button>
                </div>
                <el-pagination
                    class="flex-main text-right"
                    @size-change="handleSizeChangeHandle"
                    @current-change="handleCurrentChangeHandle"
                    :page-sizes="[10, 20, 50, 100]"
                    :current-page="query.page"
                    :page-size="query.limit"
                    :total="totalPage"
                    layout="total, sizes, prev, pager, next">
                </el-pagination>
            </div>
        </div>
    </el-drawer>
</template>

<script>
export default {
    name: 'select-user',
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        type: {
            type: String,
            default: 'single'
        },
        params: {
            type: Object,
            default: () => {
                return {}
            }
        }
    },
    data() {
        return {
            show: false,
            totalPage: 0,
            query: {
                page: 1,
                limit: 10,
                username: '',
                deptName: ''
            },
            tableHeight: '100%',
            userList: [],
            checkedIds: [],
            checkedItems: []
        }
    },
    computed: {
        isShow: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        }
    },
    mounted () {
        this.$nextTick(() => {
        })
    },
    created () {
        for(let key in this.params) {
            this.query[key] = this.params[key]
        }
        this.fetchUserList(true)
    },
    methods: {
        // 列表查询
        fetchUserList(isReload) {
            if (isReload) {
                this.query.page = 1
            }
            this.$http.request('user_list', this.query, false, true).then(({data}) => {
                if (data && data.code === 0) {
                    this.userList = data.page.list
                    this.totalPage = data.page.totalCount
                } else {
                    this.userList = []
                    this.totalPage = 1
                    this.$message.error(data.msg)
                }
            })
        },        
        // 每页数
        handleSizeChangeHandle (val) {
            this.query.limit = val
            this.query.page = 1
            this.fetchUserList()
        },
        // 当前页
        handleCurrentChangeHandle (val) {
            this.query.page = val
            this.fetchUserList()
        },        
        // 多选
        handleRowChecked(isCheck, row) {
            let key = this.checkedItems.findIndex(val => { return val.userId == row.userId})
            if (isCheck && key == -1) {
                this.checkedIds.push(row.userId)
                this.checkedItems.push(row)
            } else if (!isCheck && key > -1) {
                this.checkedIds.splice(key, 1)
                this.checkedItems.splice(key, 1)
            }
        },
        // 选择
        handleSelectedUser(user) {
            this.$emit('select', user)
            this.isShow = false
        },
        // 多选确认
        handleConfirm() {
            this.$emit('select', this.checkedItems)
            this.isShow = false
        },
        handleOpen() {
            let header = document.getElementById('el-drawer__title').offsetHeight
            let search = this.$refs.searchViewer.$el.offsetHeight
            let pagev = this.$refs.pageViewer.offsetHeight
            this.tableHeight = window.innerHeight - header - search - pagev - 32 - 50
        },
        handleClosed() {
            this.checkedIds = []
            this.checkedItems = []
        }
    }
}
</script>
<style lang="scss" scoped>
    
</style>
