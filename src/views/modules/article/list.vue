<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.description" placeholder="内容" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <selectStatus v-model="queryParams.type" keyName="article_type" placeholder="帖子类型" />
            </el-form-item>
            <el-form-item>
                <selectStatus v-model="queryParams.state" keyName="auth_status" placeholder="审核状态" />
            </el-form-item>
            <el-form-item>
                <selectStatus v-model="queryParams.is_delete" keyName="del_status" placeholder="帖子状态" />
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
                <el-button v-if="isAuth('article:edit')" type="primary" @click="$router.push({name: 'article-add'})">新增</el-button>
                <el-button v-if="isAuth('article:auth')" type="primary" @click="handleShowAuth('batch')">批量审核</el-button>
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
            <!-- <el-table-column prop="title" header-align="center" align="left" label="标题" :show-overflow-tooltip="true">
                <template slot-scope="scope">
                    <span :class="{'is_delete':scope.row.is_delete}">{{scope.row.title}}</span>
                </template>
            </el-table-column> -->
            <el-table-column prop="description" header-align="center" align="left" label="内容" :show-overflow-tooltip="true">
                <template slot-scope="scope">
                    <span :class="{'is_delete':scope.row.is_delete}">{{scope.row.description}}</span>
                </template>
            </el-table-column>
            <el-table-column prop="type" width="120" align="center" label="帖子类型">
                <template slot-scope="scope">
                    <el-tag size="mini" class="wl-margin-right-xs" :type="typeCls[scope.row.type]" >{{transDict('article_type', scope.row.type)}}</el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="state" align="center" width="120" label="状态">
                <template slot-scope="scope">
                    <el-tag v-if="scope.row.is_delete" size="mini" type="danger" effect="dark">已删除</el-tag>
                    <el-tag v-else size="mini" :type="authStatusCls[scope.row.state]" effect="dark">{{transDict('auth_status', scope.row.state)}}</el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="view_count" align="center" label="浏览" width="100" />
            <el-table-column prop="up_count" align="center" label="点赞" width="100" />
            <el-table-column prop="collect_count" align="center" label="收藏" width="100" />
            <el-table-column header-align="center" align="center" width="180" label="更新时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.updated_at)}}
                </template>
            </el-table-column>
            <el-table-column header-align="center" align="center" width="180" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="160" label="操作">
                <template slot-scope="scope">
                    <div class="text-right">
                        <el-button v-if="isAuth('article:auth') && scope.row.state==0 && !scope.row.is_delete" type="text" size="small" @click="handleShowAuth(scope.row)">审核</el-button>
                        <el-button type="text" size="small" @click="$router.push({name: 'article-detail', query: {id: scope.row.id}})">详情</el-button>
                        <!-- <el-button type="text" size="small" @click="$router.push({name: 'article-edit', query: {id: scope.row.id}})">修改</el-button> -->
                        <template v-if="isAuth('article:edit')">
                            <el-button v-if="scope.row.is_delete" type="text" size="small" class="color-warning" @click="deleteHandle(scope.row, false)">恢复</el-button>
                            <el-button v-else type="text" size="small" class="color-danger" @click="deleteHandle(scope.row, true)">删除</el-button>
                        </template>
                    </div>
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
    </div>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            firstLoad: true,
            showAuthForm: false,
            typeDict: [],
            authDict: [],
            typeCls: ['', 'primary', 'warning'],
            queryParams: {
                page: 1,
                size: 10,
                description: '',
                type: '',
                state: '',
                is_delete: '',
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
    },
    created () {
        this.getDataDict(['article_type', 'auth_status'], () => {
            this.$set(this, 'typeDict', this.getDictByClassName('article_type'))
            this.$set(this, 'authDict', this.getDictByClassName('auth_status'))
        })
        this.$nextTick(() => {
            this.firstLoad = false
        })
    },
    activated () {
        if (this.$route.params.state!=null) {
            this.queryParams.state = this.$route.params.state
        }
        this.getDataList()
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
            if (isReload) {
                this.queryParams.page = 1
            }
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, _sort: 'id:DESC' }
            if (this.queryParams.description) {
                params['description_contains'] = this.queryParams.description
            }
            if (this.queryParams.type) {
                params['type'] = this.queryParams.type
            }
            if (this.queryParams.state != null) {
                params['state'] = this.queryParams.state
            }
            if (this.queryParams.is_delete != null) {
                params['is_delete'] = this.queryParams.is_delete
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
            this.$http.request('articles_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('articles_count', params, (count) => {
                this.totalPage = count
            })
        },
        handleCanSelect(row, index) {
            return row.state == 0 && !row.is_delete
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
        // 多选
        selectionChangeHandle (val) {
            this.dataListSelections = val
        },
        // 审核-显示
        handleShowAuth(item) {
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
                    this.handleSubmitAuth(v, isPass, () => {
                        if (k == (this.dataListSelections.length - 1)) {
                            this.$message.success('操作成功')
                            this.$set(this, 'showAuthForm', false)
                            this.$set(this, 'authLoading', false)
                            this.getDataList()
                        }
                    })
                })
            } else {
                this.handleSubmitAuth(this.cachedRow, isPass, false)
            }

            
        },
        handleSubmitAuth(item, isPass, callback) {
            let submitData = {
                state: isPass ? 1 : 2,
                auth_content: this.authContent
            }
            this.authLoading = true
            this.$http.request(['articles_update', item.id], submitData, false, true).then(({data}) => {
                if (data && data.id) {
                    if (!callback) {
                        this.$message.success('操作成功')
                        this.$set(this, 'showAuthForm', false)
                        if (item.type == 2 && isPass) {
                            this.handleAddIntegral(item)
                        }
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
        handleAddIntegral(item) {
            let dataForm = {
                userId: item.author.id,
                type: 6,
                action: 1,
                desc: '',
                target: item.id
            }
            this.$http.request('integrals_add', dataForm, false, true).then(({data}) => {})
        },
        // 删除
        deleteHandle (row, isDelete) {
            let title = '确定要'+(isDelete?'删除':'恢复')+'该帖子吗?'
            this.$confirm(title, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['articles_update', row.id], {is_delete: isDelete}, false, false).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('操作成功')
                        this.getDataList()
                    } else {
                        this.$message.error(data.msg)
                    }
                })
            }).catch(() => {})
        }
    }
}
</script>
