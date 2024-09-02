<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.name" placeholder="专家姓名" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <selectStatus v-model="queryParams.state" keyName="auth_status" placeholder="审核状态" />
            </el-form-item>
            <el-form-item label="创建时间" class="wl-margin-bottom-xs">
                <el-date-picker
                    v-model="queryParams.startTime"
                    type="datetime"
                    align="center"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    placeholder="开始时间">
                </el-date-picker>
            </el-form-item>
            <el-form-item label="-" class="wl-margin-bottom-xs">
                <el-date-picker
                    v-model="queryParams.endTime"
                    type="datetime"
                    align="center"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    placeholder="结束时间">
                </el-date-picker>
            </el-form-item>
            <el-form-item>
                <el-button @click="getDataList(true)">查询</el-button>
                <el-button v-if="isAuth('professor:edit')" type="primary" @click="$router.push({name: 'professor-add'})">新增</el-button>
                <el-button v-if="isAuth('professor:auth')" type="primary" @click="handleShowAuth('batch')">批量审核</el-button>
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            @selection-change="selectionChangeHandle"
            style="width: 100%;">
            <el-table-column
                type="selection"
                header-align="center"
                align="center"
                :selectable="handleCanSelect"
                width="50">
            </el-table-column>
            <el-table-column  prop="id" label="ID" width="80" align="center"></el-table-column>
            <el-table-column prop="name" align="center" label="专家姓名" width="140" :show-overflow-tooltip="true" />
            <el-table-column prop="description" align="center" label="专家介绍" :show-overflow-tooltip="true" />
            <el-table-column prop="image" align="center" width="140" label="专家头像">
                <template slot-scope="scope">
                    <el-image 
                        v-if="scope.row.image&&scope.row.image.id"
                        class="box-round"
                        style="width: 50px; height: 50px"
                        fit="cover"
                        :src="attachmentPath+scope.row.image.id" 
                        :preview-src-list="[attachmentPath+scope.row.image.id]" />
                    <span v-else>无</span>
                </template>
            </el-table-column>
            <el-table-column prop="phone" align="center" width="140" label="联系电话" />
            <el-table-column prop="unit" align="center" width="240" label="所在单位" :show-overflow-tooltip="true" />
            <el-table-column prop="jtitle" align="center" width="240" label="职称" :show-overflow-tooltip="true" />
            <el-table-column prop="specialty" align="center" width="240" label="专长" :show-overflow-tooltip="true" />
            <el-table-column prop="state" align="center" width="100" label="审核状态">
                <template slot-scope="scope">
                    <el-tooltip v-if="scope.row.state==2" effect="dark" :content="scope.row.auth_content" placement="top-start">
                        <el-tag :type="authStatusCls[scope.row.state]" size="mini">{{transDict('auth_status', scope.row.state)}}</el-tag>
                    </el-tooltip>
                    <el-tag v-else :type="authStatusCls[scope.row.state]" size="mini">{{transDict('auth_status', scope.row.state)}}</el-tag>
                </template>
            </el-table-column>
            <el-table-column header-align="center" align="center" width="200" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="160" label="操作">
                <template slot-scope="scope">
                    <el-button type="text" size="small" @click="handleShowDetail(scope.row)">详情</el-button>
                    <el-button v-if="isAuth('professor:edit')" type="text" size="small" @click="$router.push({name: 'professor-edit', query: {id: scope.row.id}})">修改</el-button>
                    <el-button v-if="isAuth('professor:auth') && scope.row.state==0" type="text" size="small" @click="handleShowAuth(scope.row)">审核</el-button>
                    <el-button v-if="isAuth('professor:edit')" type="text" size="small" class="color-danger" @click="deleteHandle(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination
            @size-change="sizeChangeHandle"
            @current-change="currentChangeHandle"
            :current-page="queryParams.page"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="queryParams.size"
            :total="totalPage"
            layout="total, sizes, prev, pager, next, jumper">
        </el-pagination>

        <!-- 审核 -->
        <el-dialog
            title="审核"
            :visible.sync="showAuthForm">
            <el-form ref="authForm">
                <el-form-item label="审批意见">
                    <el-input v-model="authContent" type="textarea" :rows="6" placeholder="请输入审批意见"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button :loading="authLoading" @click="showAuthForm = false">取 消</el-button>
                <el-button type="danger" :loading="authLoading" @click="handleDoAuth(false)">不通过</el-button>
                <el-button type="primary" :loading="authLoading" @click="handleDoAuth(true)">通过</el-button>
            </span>
        </el-dialog>
        <ProfessorDetail v-if="showDetail" ref="professorDetail" />
    </div>
</template>

<script>
import ProfessorDetail from './detail'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            firstLoad: true,
            showAuthForm: false,
            showDetail: false,
            queryParams: {
                page: 1,
                size: 10,
                name: '',
                startTime: '',
                endTime: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false,
            authLoading: false,
            cachedRow: {},
            authContent: '',
        }
    },
    components: {
        ProfessorDetail
    },
    created () {
        this.getDataDict(['auth_status'], () => {})
        this.$nextTick(() => {
            this.firstLoad = false
        })
    },
    activated () {
        this.getDataList()
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
            if (isReload) {
                this.queryParams.page = 1
            }
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, _sort: 'id:DESC' }
            if (this.queryParams.name) {
                params['name_contains'] = this.queryParams.name
            }
            if (this.queryParams.state != null) {
                params['state'] = this.queryParams.state
            }
            if (this.queryParams.startTime && this.queryParams.endTime && this.queryParams.startTime >= this.queryParams.endTime) {
                this.$message.error('开始时间应小于结束时间')
                return
            }
            if (this.queryParams.startTime) {
                params['created_at_gte'] = this.queryParams.startTime
            }
            if (this.queryParams.endTime) {
                params['created_at_lte'] = this.queryParams.endTime
            }
            this.$http.request('professors_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('professors_count', params, (count) => {
                this.totalPage = count
            })
        },
        // 每页数
        sizeChangeHandle (val) {
            this.queryParams.size = val
            this.getDataList(true)
        },
        // 当前页
        currentChangeHandle (val) {
            this.queryParams.page = val
            this.getDataList()
        },
        handleCanSelect(row, index) {
            return row.state == 0
        },
        // 多选
        selectionChangeHandle (val) {
            this.dataListSelections = val
        },
        // 详情
        handleShowDetail(row) {
            this.showDetail = true
            this.$nextTick(() => {
                this.$refs.professorDetail.init(row.id)
            })
        },
        // 删除
        deleteHandle (row) {
            this.$confirm(`确定要删除该专家信息吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['professors_delete', row.id], {}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('删除成功')
                        this.getDataList(true)
                    } else {
                        this.$message.error(data.msg)
                    }
                })
            }).catch(() => {})
        },
        // 审核-显示
        handleShowAuth(item) {
            console.log(this.dataListSelections)
            if (item == 'batch' && (!this.dataListSelections || this.dataListSelections.length == 0)) {
                this.$message.error('请选择要审核的记录')
                return
            }
            this.cachedRow = item
            this.authContent = ''
            this.showAuthForm = true
        },
        // 审核
        handleDoAuth(isPass) {
            if (this.authLoading) {
                return
            }
            if (!isPass && !this.authContent) {
                this.$message.error('不通过需要输入审批意见，请输入您的审批意见')
                return
            }

            if (this.cachedRow == 'batch') {
                this.dataListSelections.forEach((v, k) => {
                    this.handleSubmitAuth(v.id, isPass, () => {
                        if (k == (this.dataListSelections.length - 1)) {
                            this.$message.success('操作成功')
                            this.$set(this, 'showAuthForm', false)
                            this.$set(this, 'authLoading', false)
                            this.getDataList()
                        }
                    })
                })
            } else {
                this.handleSubmitAuth(this.cachedRow.id, isPass, false)
            }
        },
        handleSubmitAuth(id, isPass, callback) {
            let submitData = {
                state: isPass ? 1 : 2,
                auth_content: this.authContent
            }
            this.authLoading = true
            this.$http.request(['professors_update', id], submitData, false, true).then(({data}) => {
                if (data && data.id) {
                    if (!callback) {
                        this.$message.success('操作成功')
                        this.$set(this, 'showAuthForm', false)
                        this.getDataList()
                    }
                } else {
                    this.$message.error(data.msg)
                }
            }).finally(() => {
                if (!callback) {
                    this.$set(this, 'authLoading', false)
                }
                callback && callback()
            })
        },
    }
}
</script>
