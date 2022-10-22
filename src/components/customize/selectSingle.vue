<template>
    <el-drawer :title="config.title" :visible.sync="isShow" direction="rtl" :size="drawerSize" @opened="handleOpen">
        <div class="wl-padding-horizontal-xs">
            <el-form ref="searchViewer"  :inline="true" size="small" @submit.native.prevent>
                <el-form-item v-for="item in config.queryConfig">
                    <SelectOrgan v-if="item.type=='organ'" type="name" v-model="queryParams[item.key]" placeholder="部门"></SelectOrgan>
                    <el-input v-else v-model="queryParams[item.key]" :placeholder="item.title" clearable @keyup.enter.native="fetchList(true)"></el-input>
                </el-form-item>
                <el-form-item v-if="config.queryConfig && config.queryConfig.length>0">
                    <el-button type="primary" @click="fetchList(true)">查询</el-button>
                </el-form-item>
            </el-form>
            <div ref="tableViewer" class="flex-main">
                <el-table 
                    :height="tableHeight"
                    class="wl-full"
                    border
                    :data="dataList">
                    <el-table-column v-for="col in config.tableColumn" :prop="col.prop" :label="col.label" :align="col.align||'center'" :width="col.width" :show-overflow-tooltip="col.tooltip||false">
                        <template slot-scope="scope">
                            <template v-if="col.type=='image'">
                                <el-image 
                                    v-if="scope.row[col.prop]&&scope.row[col.prop].id"
                                    class="box-round"
                                    style="width: 40px; height: 40px"
                                    fit="cover"
                                    :src="scope.row[col.prop].url" 
                                    :preview-src-list="[scope.row[col.prop].url]" />
                                <span v-else>无</span>
                            </template>
                            <span v-else>{{scope.row[col.prop]}}</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" align="center" width="80">
                        <template slot-scope="scope">
                            <el-button type="text" size="mini" @click="handleSelected(scope.row)"><i class="el-icon-plus"></i>&nbsp;选择</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>
            <div ref="pageViewer" class="flex flex-ai-center wl-margin-bottom-lg">
                <div class="flex flex-ai-center">
                    <el-pagination
                        @size-change="sizeChangeHandle"
                        @current-change="currentChangeHandle"
                        :current-page="query.page"
                        :page-sizes="[10, 20, 50, 100]"
                        :page-size="query.size"
                        :total="totalPage"
                        layout="total, sizes, prev, pager, next, jumper">
                    </el-pagination>
                </div>
            </div>
        </div>
    </el-drawer>
</template>

<script>
export default {
    name: 'select-single',
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        config: {
            type: Object,
            default: () => {
                return {
                    title: '',
                    url: '',
                    queryConfig: [],
                    tableColumn: []
                }
            }
        }

    },
    data() {
        return {
            show: false,
            tableHeight: '100%',
            totalPage: 0,
            pageIndex: 1,
            query: {
                page: 1,
                size: 10
            },
            queryParams: {},
            dataListLoading: false,
            dataList: [],
            itemList: []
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
        },
        drawerSize: {
            get() {
                return this.config.size || '50%'
            }
        }
    },
    created () {
        if (this.config.queryConfig && this.config.queryConfig.length > 0) {
            this.config.queryConfig.forEach(val => {
                this.$set(this.queryParams, val.key, '')
            })
        }
        this.fetchList(true)
    },
    methods: {
        // 列表查询
        fetchList(isReload) {
            if (isReload) {
                this.query.page = 1
            }
            let params = {_start: (this.query.page-1)*this.query.size, _limit: this.query.size, _sort: 'id:DESC' }
            for (let key in this.queryParams) {
                params[key] = this.queryParams[key]
            }
            this.$http.request(this.config.url, params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount(this.config.url, params, (count) => {
                this.totalPage = count
            })
        },
        // 总数
        handleFetchCount(key, params, callback) {
            delete params['_start']
            delete params['_limit']
            this.$http.request(key, params, false, true).then(({data}) => {
              callback((+data||0))
            }).catch(() => {
              callback(0)
            })
        },
        // 每页数
        sizeChangeHandle (val) {
            this.query.size = val
            this.fetchList(true)
        },
        // 当前页
        currentChangeHandle (val) {
            this.query.page = val
            this.fetchList()
        },
        // 选择
        handleSelected(item) {
            this.$emit('select', item)
            this.isShow = false
        },
        handleOpen() {
            let header = document.getElementById('el-drawer__title').offsetHeight
            let search = this.$refs.searchViewer.$el.offsetHeight
            let pagev = this.$refs.pageViewer.offsetHeight
            this.tableHeight = window.innerHeight - header - search - pagev - 32 - 50
        },
    }
}
</script>
<style lang="scss" scoped>
    
</style>
