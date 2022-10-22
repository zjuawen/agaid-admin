<template>
    <div class="mod-user">
        <el-row :gutter="20">
            <el-col :span="6">
                <el-card shadow="never">
                    <el-form ref="dataForm" :model="dataForm" :rules="dataRule">
                        <el-form-item label="品种名称" prop="name" class="is-required">
                            <el-input v-model="dataForm.name" placeholder="分类名"></el-input>
                        </el-form-item>
                        <el-form-item label="品种标识" prop="slug" class="is-required">
                            <el-input v-model="dataForm.slug" placeholder="分类标识"></el-input>
                        </el-form-item>
                        <el-form-item label="父品种" prop="parent">
                            <categories ref="categories" v-model="dataForm.parent" type="1" />
                        </el-form-item>
                        <el-form-item label="排序" prop="sort">
                            <el-input v-model="dataForm.sort" type="number" placeholder="排序-从小到大"></el-input>
                        </el-form-item>
                        <el-form-item class="wl-margin-top-lg">
                            <div class="flex flex-ai-center">
                                <el-button type="primary" class="flex-main" @click="handleSave">{{dataForm.id?'保存':'新增'}}</el-button>
                                <el-button class="flex-main" @click="handleReset()">重置</el-button>
                            </div>
                        </el-form-item>
                    </el-form>
                </el-card>
            </el-col>
            <el-col :span="18">
                <el-table
                    v-loading="dataListLoading"
                    border
                    row-key="id"
                    :data="dataTree"
                    :tree-props="{children: 'children', hasChildren: 'hasChildren'}">
                    style="width: 100%;">
                    <el-table-column prop="name" header-align="left" align="left" label="分类名" :show-overflow-tooltip="true" />
                    <el-table-column prop="slug" header-align="center" align="center" label="分类标识" :show-overflow-tooltip="true" />
                    <el-table-column header-align="center" align="center" label="父分类">
                        <template slot-scope="scope">
                            <span v-if="scope.row.parent">{{scope.row.parent.name}}</span>
                            <span v-else>-</span>
                        </template>
                    </el-table-column>
                    <el-table-column prop="sort" align="center" label="排序" />
                    <el-table-column header-align="center" align="center" label="创建时间">
                        <template slot-scope="scope">
                            {{handleDateView(scope.row.created_at)}}
                        </template>
                    </el-table-column>
                    <el-table-column fixed="right" header-align="center" align="center" width="180" label="操作">
                        <template slot-scope="scope">
                            <el-button type="text" size="small" @click="addOrUpdateHandle(scope.row)">修改</el-button>
                            <el-button type="text" size="small" class="color-danger" @click="deleteHandle(scope.row)">删除</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </el-col>
        </el-row>
    </div>
</template>

<script>
import { base } from '@/mixins/base'
import { treeDataTranslate } from '@/utils'
export default {
    mixins: [ base ],
    components: {},
    data () {
        return {
            showTree: false,
            showMedia: false,
            dataTree: [],
            dataList: [],
            dataListLoading: false,
            dataForm: {
                type: 1,
                thumb: {}
            },
            dataRule: {}
        }
    },
    computed: {
        userId: {
            get () { return this.$store.state.user.id }
        }
    },
    activated () {
        this.handleFetchList()
    },
    methods: {
        // 获取数据列表
        handleFetchList () {
            this.$http.request('category_list', {type: 1, _sort: 'sort:ASC'}, false, true).then(({data}) => {
                if (data && data.length > 0) {                    
                    data.forEach(v => {
                        v.parentId = (v.parent&&v.parent.id) ? v.parent.id : 0
                    })
                    this.dataList = data || []
                    this.dataTree = treeDataTranslate(data)
                } else {
                    this.dataList = []
                }
            })
        },
        handleReset() {
            this.dataForm = { type: 1 }
        },
        handleShowMedia(key, accept) {
            this.mediaKey = key
            this.mediaAccept = accept || ''
            this.showMedia = true
        },
        // 媒体库选择
        handleMediaCallback(file) {
            if (this.mediaKey) {
                this.$set(this.dataForm, this.mediaKey, file)
            }
        },
        // 上传完成回调
        handleUploadCallback(res, file, fileList) {
            if (res && res.length > 0) {
                let file = res[0]
                this.$set(this.dataForm, 'image', file)
            }
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        // 删除图片
        handleRemove(file, fileList) {
            this.$set(this.dataForm, 'image', {})
        },
        // 新增 / 修改
        addOrUpdateHandle (row) {
            let item = JSON.parse(JSON.stringify(row))
            item.parent = (item.parent&&item.parent.id) ? (item.parent.id+'') : ''
            this.dataForm = item
        },
        handleSave() {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    if (!this.dataForm.name) {
                        this.$message.error('分类名称不能为空')
                        return
                    }
                    if (!this.dataForm.slug) {
                        this.$message.error('分类标识不能为空')
                        return
                    }
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    if (submitData.id) {
                        submitData['updated_by'] = this.userId
                        this.$http.request(['category_update', submitData.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.$set(this, 'dataForm', { type: 1 })
                                this.handleFetchList()
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    } else {
                        let sidx = this.dataList.findIndex(v => { return v.slug == submitData.slug })
                        if (sidx > -1) {
                            this.$message.error('分类标识不可重复')
                            return
                        }
                        delete submitData['id']
                        submitData['created_by'] = this.userId
                        this.$http.request('category_save', submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.$set(this, 'dataForm', { type: 1 })
                                this.handleFetchList()
                                this.$refs.categories.fetchCategoriesList()
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    }
                }
            })
        },
        // 删除
        deleteHandle (row) {
            let cur = this.dataList.find(v =>  { return v.id == row.id})
            if (cur && cur.children && cur.children.length > 0) {
                this.$message.error('该分类含有子分类，不允许删除')
                return
            }
            this.$confirm(`确定要删除分类【${row.name}】吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['category_delete', row.id], {}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('删除成功')
                        this.handleFetchList()
                    } else {
                        this.$message.error(data.msg)
                    }
                })
            }).catch(() => {})
        }
    }
}
</script>
