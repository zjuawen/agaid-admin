<template>
    <div class="mod-user">
        <el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="dataForm.userName" placeholder="用户名" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-button @click="getDataList()">查询</el-button>
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column prop="id" header-align="center" align="center" width="80" label="ID" />
            <el-table-column prop="username" header-align="center" align="center" label="用户名" />
            <el-table-column prop="customer.real_name" header-align="center" align="center" label="姓名" />
            <el-table-column header-align="center" align="center" label="性别">
                <template slot-scope="scope">{{scope.row.customer.gender==1?'男':'女'}}</template>
            </el-table-column>
            <el-table-column prop="customer.birthday" header-align="center" align="center" label="出生日期" />
            <el-table-column prop="customer.school" header-align="center" align="center" label="院校" />
            <el-table-column prop="customer.specialty" header-align="center" align="center" label="专业" />
            <el-table-column prop="status" header-align="center" align="center" label="状态">
                <template slot-scope="scope">
                    <el-tag v-if="scope.row.blocked === 1" size="small" type="danger">禁用</el-tag>
                    <el-tag v-else size="small">正常</el-tag>
                </template>
            </el-table-column>
            <el-table-column header-align="center" align="center" width="180" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="150" label="操作">
                <template slot-scope="scope">
                    <el-button v-if="!scope.row.blocked" class="color-danger" type="text" size="small" @click="deleteHandle(scope.row, 1)">禁用</el-button>
                    <el-button v-else type="text" class="color-success" size="small" @click="deleteHandle(scope.row, 0)">启用</el-button>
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
    </div>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            dataForm: {
                userName: ''
            },
            dataList: [],
            pageIndex: 1,
            pageSize: 10,
            totalPage: 0,
            dataListLoading: true,
            dataListSelections: [],
            addOrUpdateVisible: false
        }
    },
    components: {},
    activated () {
        this.getDataList()
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
            if (isReload) {
                this.pageIndex = 1
            }
            let params = {role: 4, _start: (this.pageIndex-1)*this.pageSize, _limit: this.pageSize }
            if (this.dataForm.userName) {
                params['username_contains'] = this.dataForm.userName
            }
            this.dataListLoading = true
            this.$http.request('sys_users', params, false, true).then(({data}) => {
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
        deleteHandle (row, type) {
            let msg = type == 1 ? '禁用' : '解除'
            this.$confirm(`确定要${msg}用户【${row.username}】吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['sys_users_update', row.id], { blocked: type}, false, true).then(({data}) => {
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
        }
    }
}
</script>
