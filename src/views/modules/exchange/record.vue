<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.name" placeholder="物品名称" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-input v-model="queryParams.nickname" placeholder="微信昵称" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-input v-model="queryParams.username" placeholder="联系人" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-input v-model="queryParams.phone" placeholder="联系电话" clearable></el-input>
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
                <!-- <el-button type="primary" @click="$router.push({name: 'exchange-goods-add'})">新增</el-button> -->
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column  prop="id" label="ID" width="80" align="center"></el-table-column>
            <el-table-column prop="goods.name" header-align="left" align="left" label="物品名称" :show-overflow-tooltip="true">
                <template slot-scope="scope">
                    {{scope.row.goods.name}}
                </template>
            </el-table-column>
            <el-table-column prop="customer.nickname" header-align="center" align="center" width="120" label="微信昵称" />
            <el-table-column prop="username" header-align="center" align="center" width="100" label="联系人" />
            <el-table-column prop="phone" header-align="center" align="center" width="110" label="电话" />
            <el-table-column prop="address" header-align="center" align="left" label="地址">
                <template slot-scope="scope">
                    {{scope.row.region}} {{scope.row.address}}
                </template>
            </el-table-column>
            <el-table-column prop="shipping_name" header-align="center" align="center" width="100" label="物流名称" />
            <el-table-column prop="shipping_code" header-align="center" align="center" label="物流单号" />
            <el-table-column header-align="center" align="center" width="180" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="200" label="操作">
                <template slot-scope="scope">
                    <el-button type="text" size="small" @click="handleShowDetail(scope.row)">详情</el-button>
                    <el-button v-if="isAuth('exchange:edit')" type="text" size="small" @click="handleShowEdit(scope.row)">修改</el-button>
                    <!-- <el-button v-if="isAuth('exchange:edit')" type="text" size="small" class="color-danger" @click="deleteHandle(scope.row)">删除</el-button> -->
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

        <recordDetail v-if="showDetail" ref="recordDetail" />
        <AddOrUpdate v-if="showEdit" ref="addOrUpdate" @refreshDataList="getDataList" />
    </div>
</template>

<script>
import recordDetail from './record-detail'
import AddOrUpdate from './record-add-or-update'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            firstLoad: true,
            showDetail: false,
            showEdit: false,
            typeDict: [],
            queryParams: {
                page: 1,
                size: 10,
                name: '',
                nickname: null,
                username: '',
                phone: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false
        }
    },
    components: {
        recordDetail,
        AddOrUpdate
    },
    created () {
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
                params['goods.name_contains'] = this.queryParams.name
            }
            if (this.queryParams.nickname) {
                params['customer.nickname_contains'] = this.queryParams.nickname
            }
            if (this.queryParams.username) {
                params['username_contains'] = this.queryParams.username
            }
            if (this.queryParams.phone) {
                params['phone_contains'] = this.queryParams.phone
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
            this.$http.request('exchangeorders_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('exchangeorders_count', params, (count) => {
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
                this.$refs.recordDetail.init(row.id)
            })
        },
        // 编辑
        handleShowEdit(row) {
            this.showEdit = true
            this.$nextTick(() => {
                this.$refs.addOrUpdate.init(row.id)
            })
        }
    }
}
</script>
