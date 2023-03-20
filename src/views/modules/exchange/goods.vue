<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.name" placeholder="物品名称" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-select v-model="queryParams.publish" clearable placeholder="上架状态">
                    <el-option label="已上架" value="1"></el-option>
                    <el-option label="未上架" value="2"></el-option>
                </el-select>
            </el-form-item>
            <el-form-item label="活动时间" class="wl-margin-bottom-xs">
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
                <el-button v-if="isAuth('exchange:goods:edit')" type="primary" @click="$router.push({name: 'exchange-goods-add'})">新增</el-button>
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column  prop="id" label="ID" width="80" align="center"></el-table-column>
            <el-table-column prop="name" header-align="left" align="left" label="物品名称" :show-overflow-tooltip="true">
                <template slot-scope="scope">
                    <el-tag size="mini" :type="typeTagDict[scope.row.type]">{{transDict('exchange_goods_type', scope.row.type)}}</el-tag> {{scope.row.name}}
                </template>
            </el-table-column>
            <el-table-column prop="integral" align="center" width="100" label="兑换积分" />
            <el-table-column prop="number" align="center" width="100" label="库存" />
            <el-table-column prop="status" header-align="center" align="center" width="100" label="状态">
                <template slot-scope="scope">
                    <el-tag v-if="!scope.row.published_at" size="mini" type="warning" effect="dark">未上架</el-tag>
                    <el-tag v-else size="mini" type="success" effect="dark">已上架</el-tag>
                </template>
            </el-table-column>

            <el-table-column header-align="center" align="center" label="活动时间">
                <template slot-scope="scope">
                    开始：{{handleDateView(scope.row.start_time)}} <br />结束：{{handleDateView(scope.row.end_time)}}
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
                    <el-button type="text" size="small" @click="handleShowDetail(scope.row)">详情</el-button>
                    <el-button v-if="isAuth('exchange:goods:edit')" type="text" size="small" @click="$router.push({name: 'exchange-goods-edit', query: {id: scope.row.id}})">修改</el-button>

                    <el-button v-if="isAuth('exchange:goods:edit')&&!scope.row.published_at" type="text" size="small" @click="handlePublished(scope.row.id)">上架</el-button>
                    <el-button v-if="isAuth('exchange:goods:edit')&&scope.row.published_at" type="text" size="small" class="color-danger" @click="handleUnPublished(scope.row.id)">下架</el-button>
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

        <GoodsDetail v-if="showDetail" ref="goodsDetail" />
    </div>
</template>

<script>
import GoodsDetail from './goods-detail'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            firstLoad: true,
            showDetail: false,
            typeTagDict: ['','primary','success'],
            queryParams: {
                page: 1,
                size: 10,
                name: '',
                publish: null,
                startTime: '',
                endTime: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false
        }
    },
    components: {
        GoodsDetail
    },
    created () {
        this.getDataDict(['exchange_goods_type'], () => {})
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
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, _publicationState: 'preview', _sort: 'id:DESC' }
            if (this.queryParams.name) {
                params['name_contains'] = this.queryParams.name
            }
            if (this.queryParams.publish == 1) {
                params['_publicationState'] = 'live'
            } else if (this.queryParams.publish == 2) {
                params['published_at_null'] = true
            }
            if (this.queryParams.startTime && this.queryParams.endTime && this.queryParams.startTime >= this.queryParams.endTime) {
                this.$message.error('开始时间应小于结束时间')
                return
            }
            if (this.queryParams.startTime) {
                params['start_time_at_gte'] = this.queryParams.startTime
            }
            if (this.queryParams.endTime) {
                params['end_time_at_lte'] = this.queryParams.endTime
            }
            this.$http.request('exchangegoods_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('exchangegoods_count', params, (count) => {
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
        // 多选
        selectionChangeHandle (val) {
            this.dataListSelections = val
        },
        // 详情
        handleShowDetail(row) {
            this.showDetail = true
            this.$nextTick(() => {
                this.$refs.goodsDetail.init(row.id)
            })
        },
        // 上架
        handlePublished(id) {
            this.$http.request(['exchangegoods_publish', id], {}, false, true).then(({data}) => {
                if (data && data.id) {
                    this.$message.success('操作成功')
                    this.getDataList()
                }
            })
        },
        // 下架
        handleUnPublished(id) {
            this.$http.request(['exchangegoods_unpublish', id], {}, false, true).then(({data}) => {
                if (data && data.id) {
                    this.$message.success('操作成功')
                    this.getDataList()
                }
            })
        }
    }
}
</script>
