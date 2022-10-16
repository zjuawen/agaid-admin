<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="60px">
                <el-col :span="8">
                    <el-card class="wl-margin-bottom-sm">
                        <div slot="header" class="clearfix">
                            <span class="text-bold">{{actTypeCN[actType]}}</span>
                        </div>
                        <el-form-item label="分类" prop="category">
                            <categories v-if="actType" v-model="dataForm.category" :type="actType+''" />
                        </el-form-item>
                        <el-form-item label="描述">
                            <el-input v-model="dataForm.desc" type="textarea" :rows="6" placeholder="描述"></el-input>
                        </el-form-item>
                    </el-card>
                    <el-card class="wl-margin-bottom-sm">
                        <div class="flex flex-ai-center">
                            <el-button class="flex-main" type="success" @click="dataFormSubmit">保存</el-button>
                            <el-button class="flex-main" @click="handleCancel">取消</el-button>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="16">
                    <el-card v-for="(item, index) in dataForm.medias" class="wl-margin-bottom-sm wl-padding-bottom-sm" label="轮播图">
                        <div slot="header" class="clearfix">
                            <span>轮播图-{{index+1}}</span>
                            <i v-if="dataForm.medias.length>1" class="pull-right el-icon-delete-solid text-20 pointer" @click="handleDeleteItem(index)"></i>
                        </div>
                        <el-col :span="12">
                            <el-form-item label="标题">
                                <el-input v-model="item.title" placeholder="标题"></el-input>
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="链接">
                                <el-input v-model="item.url" placeholder="链接"></el-input>
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="文章">
                                <el-select
                                    class="w-full"
                                    v-model="item.article"
                                    filterable
                                    remote
                                    reserve-keyword
                                    placeholder="输入关键字搜索并选择已发布的文章"
                                    :remote-method="handleFetchArticle"
                                    :loading="articleLoading"
                                    @focus="cachedIndex=index"
                                    @change="handleChangeArticle">
                                    <el-option
                                        v-for="item in articleList"
                                        :key="item.id"
                                        :label="item.title"
                                        :value="item.id">
                                        <span style="float: left; color: #8492a6; font-size: 13px">
                                            <el-tag v-for="c in item.categories" size="mini" class="wl-margin-right-xs">{{c.name}}</el-tag>
                                        </span>
                                        <span style="float: right">{{ item.title }}</span>
                                    </el-option>
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="排序">
                                <el-input v-model="item.sort" type="number" placeholder="排序"></el-input>
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item>
                                <template slot="label">
                                    <span><span class="color-danger">*</span>图片</span>
                                </template>
                                <el-upload
                                    class="uploader text-center"
                                    name="files"
                                    :action="uploadAction"
                                    :headers="uploadHeader"
                                    :show-file-list="false"
                                    :on-preview="handlePreview"
                                    :on-success="handleUploadCallback">
                                    <img v-if="item.media&&item.media.id" :src="baseUrl+item.media.url" class="w-full" style="object-fit: contain;height: 198px;" :data-idx="index" @click="handleSetCached">
                                    <i v-else class="el-icon-plus text-50 color-gray box-center" :data-idx="index" @click="handleSetCached"></i>
                                </el-upload>
                            </el-form-item>
                        </el-col>
                        <el-col :span="12"></el-col>
                    </el-card>
                    <div class="text-center wl-margin-top-lg">
                        <i class="el-icon-circle-plus-outline text-30 color-gray pointer" @click="handleAddItem"></i>
                    </div>

                </el-col>

                
            </el-form>
        </el-row>

            
        <el-image ref="previewEl" style="z-index: 101;width: 100%; height: 100%;display: none;" :src="dataForm.imagePath"></el-image>
    </div>
</template>

<script>
import { getUUID, treeDataTranslate } from '@/utils'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    inject: [ 'tabsCloseCurrentHandle' ],
    components: {  },
    data () {
        return {
            actType: null,
            actTypeCN: ['', '文章轮播', ''],
            articleLoading: false,
            articleList: [],
            cachedIndex: null,
            dataForm: {
                id: 0,
                type: null,
                desc: '',
                category: null,
                medias: [{
                    title: '',
                    url: '',
                    media: null,
                    article: null,
                    sort: 0,
                    __component: "sections.carousels-item"
                }]
            },
            dataRule: {
                category: [
                    { required: true, message: '分类不能为空', trigger: 'change' }
                ],
                medias: [
                    { required: true, message: '标题不能为空', trigger: 'blur' }
                ]
            }
        }
    },
    created () {
    },
    activated () {
        if (this.$route.query.id) {
            this.handleInit(this.$route.query.id)
        } else {
            this.actType = this.$route.query.type || null
            this.dataForm.type = this.$route.query.type || null
        }
    },
    mounted () {
    },
    methods: {
        // 获取详情
        handleInit (id) {
            this.articleList = []
            if (id) {
                this.$http.request(['carousels_info', id], {}, false, true).then(({data}) => {
                    if (data) {
                        if (data.category) {
                            data.category = data.category.id + ''
                        }
                        if (data.medias && data.medias.length > 0) {
                            data.medias.forEach(v => {
                                if (v.article && v.article.id) {
                                    this.articleList.push(JSON.parse(JSON.stringify(v.article)))
                                    v.article = v.article.id
                                }
                            })
                        }
                        this.actType = data.type
                        this.dataForm = data
                    }
                })
            } else {
                this.$nextTick(() => {
                    this.$refs['dataForm'].resetFields()
                })
            }
        },
        // 获取文章
        handleFetchArticle(keyword) {
            this.articleLoading = true
            let params = { _start: 0, _limit: 20, type: this.actType }
            if (keyword) {
                params['title_contains'] = keyword
            }
            this.$http.request('articles_list', params, false, true).then(({data}) => {
                if (data) {
                    console.log('article', data)
                    this.articleList = data
                } else {
                    this.articleList = []
                }
            }).finally(() => {
                this.$set(this, 'articleLoading', false)
            })
        },
        handleChangeArticle(aid) {
            let article = this.articleList.find(v => {return v.id == aid})
            if (article && article.image) {
                this.$set(this.dataForm.medias[this.cachedIndex], 'media', article.image)
            }
            console.log('handleChangeArticle', e)
        },
        handleSetCached(e) {
            this.cachedIndex = e.currentTarget.dataset.idx
        },
        // 上传完成回调
        handleUploadCallback(res, file, fileList) {
            console.log(res, file, fileList)
            if (res && res.length > 0) {
                let file = res[0]
                this.$set(this.dataForm.medias[this.cachedIndex], 'media', file)
            }
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        handleAddItem() {
            this.dataForm.medias.push({
                title: '',
                url: '',
                media: null,
                article: null,
                sort: 0,
                __component: "sections.carousels-item"
            })
        },
        handleDeleteItem(idx) {
            this.dataForm.medias.splice(idx, 1)
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    let isErr = false
                    submitData.medias.forEach((v, k) => {
                        if (!isErr && (!v.media || !v.media.id)) {
                            this.$message.error('轮播图-'+(k+1)+'图片不能为空')
                            isErr = true
                        }
                    })
                    if (isErr) {
                        return
                    }
                    if (submitData.id) {
                        this.$http.request(['carousels_update', submitData.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.handleInit(data.id)
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    } else {
                        delete submitData['id']
                        delete submitData['author']
                        submitData.medias.forEach(v => {
                            v.sort = (+v.sort||0)
                            if (!v.article || v.article.id) {
                                v.article = null
                            }
                        })
                        this.$http.request('carousels_save', submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.tabsCloseCurrentHandle()
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    }
                }
            })
        },
        // 取消
        handleCancel() {
            this.tabsCloseCurrentHandle()
        }
    }
}
</script>
