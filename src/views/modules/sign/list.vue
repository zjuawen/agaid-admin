<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.title" placeholder="标题" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-select v-model="queryParams.isExchange" clearable placeholder="报名类型">
                    <el-option label="资讯报名" value="1"></el-option>
                    <el-option label="兑换报名" value="2"></el-option>
                </el-select>
            </el-form-item>
            <el-form-item>
                <selectStatus v-model="queryParams.status" keyName="sign_status" placeholder="确认状态" />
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
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column  prop="id" label="ID" width="80" align="center"></el-table-column>
            <el-table-column header-align="left" align="left" label="标题" :show-overflow-tooltip="true">
                <template slot-scope="scope">
                    <el-tag v-if="scope.row.type==2" size="mini" class="wl-margin-right-xs" type="primary">兑换</el-tag>{{scope.row.type==2?scope.row.goods.name:scope.row.news.title}}
                </template>
            </el-table-column>
            <el-table-column align="center" label="微信昵称" width="100">
                <template slot-scope="scope">
                    {{scope.row.customer.nickname||'-'}}
                </template>
            </el-table-column>
            <el-table-column align="center" label="报名信息">
                <template slot-scope="scope">
                    <div class="scrollbar" style="max-height: 200px;overflow-y: auto;">
                        <signInfo :info.sync="scope.row.infos" labelWidth="120px"></signInfo>
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" label="状态" width="100">
                <template slot-scope="scope">
                    <el-tag size="mini" class="wl-margin-right-xs" :type="scope.row.status?'success':'info'" >{{transDict('sign_status', scope.row.status)}}</el-tag>
                    
                </template>
            </el-table-column>
            <!-- <el-table-column header-align="center" align="center" width="200" label="更新时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.updated_at)}}
                </template>
            </el-table-column> -->
            <el-table-column header-align="center" align="center" width="180" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="200" label="操作">
                <template slot-scope="scope">
                    <!-- <el-button type="text" size="small" @click="handleShowDetail(scope.row)">详情</el-button> -->
                    <el-button v-if="isAuth('sign:confirm')&&!scope.row.status" type="text" size="small" @click="handleDoConfirm(scope.row)">确认</el-button>
                    <el-button v-if="isAuth('sign:delete')" type="text" size="small" class="color-danger" @click="deleteHandle(scope.row)">删除</el-button>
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

    </div>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            showDetail: false,
            statusDict: [],
            queryParams: {
                page: 1,
                size: 10,
                title: '',
                startTime: '',
                endTime: '',
                status: '',
                isExchange: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false
        }
    },
    components: {},
    created () {
        this.getDataDict(['sign_status'], () => {})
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
            if (this.queryParams.title) {
                params['news.title_contains'] = this.queryParams.title
                // params["_or[0][news.title_contains]"] = this.queryParams.title 
                // params["_or[1][goods.name_contains]"] = this.queryParams.title
            }
            if (this.queryParams.startTime && this.queryParams.endTime && this.queryParams.startTime >= this.queryParams.endTime) {
                this.$message.error('开始时间应小于结束时间')
                return
            }
            if (this.queryParams.status !== '') {
                params['status'] = this.queryParams.status
            }
            if (this.queryParams.isExchange !== '') {
                params['type'] = this.queryParams.isExchange
            }
            if (this.queryParams.startTime) {
                params['created_at_gte'] = this.queryParams.startTime
            }
            if (this.queryParams.endTime) {
                params['created_at_lte'] = this.queryParams.endTime
            }
            this.$http.request('signs_list', params, false, true).then(({data}) => {
                if (data && data.length > 0) {
                    data = this.handleInitData(data)
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('signs_count', params, (count) => {
                this.totalPage = count
            })
        },
        handleInitData(data) {
            // data.forEach(v => {
            //     if (v.infos) {
            //         v.infos = JSON.parse(v.infos)
            //         console.log('infos', v.infos)
            //     }
            // })
            return data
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
        // 详情
        handleShowDetail(row) {
            this.showDetail = true
            this.$nextTick(() => {
                this.$refs.newsDetail.init(row.id)
            })
        },
        // 删除
        deleteHandle (row) {
            this.$confirm(`确定要删除该报名吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['signs_delete', row.id], {}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('删除成功')
                        if (row.type == 2) {
                            this.handleExchange({id: row.goods.id, action: -1, userId: row.user.id})
                        }
                        this.getDataList(true)
                    } else {
                        this.$message.error(data.msg)
                    }
                })
            }).catch(() => {})
        },
        handleDoConfirm(row) {
            this.$confirm(`确定该操作吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['signs_update', row.id], {status: 1}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('操作成功')
                        this.getDataList(true)
                    } else {
                        this.$message.error(data.msg)
                    }
                })
            }).catch(() => {})
        }
    }
}
</script>
