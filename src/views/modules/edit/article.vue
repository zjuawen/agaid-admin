<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" label-position="top" ref="dataForm" @keyup.enter.native="dataFormSubmit()">
                <el-col :span="16">
                    <el-card>
                        <div slot="header" class="clearfix">
                            <span class="text-bold">文章信息</span>
                        </div>
                        <el-form-item label="标题" prop="title">
                            <el-input v-model="dataForm.title" placeholder="标题"></el-input>
                        </el-form-item>
                        <!-- <el-form-item label="简短标题" prop="abbr">
                            <el-input v-model="dataForm.abbr" placeholder="简短标题"></el-input>
                        </el-form-item> -->
                        <el-form-item label="描述" prop="description">
                            <el-input v-model="dataForm.description" type="textarea" :rows="6" placeholder="描述"></el-input>
                        </el-form-item>
                        <el-form-item label="内容" prop="content">
                            <tinymce v-model="dataForm.content"></tinymce>
                        </el-form-item>
                    </el-card>
                </el-col>
                <el-col :span="8">
                    <el-card class="wl-margin-bottom-sm">
                        <div class="flex flex-ai-center">
                            <el-button v-if="!loading&&dataForm.published_at" class="flex-main" type="primary" @click="handlePublished(false)">取消发布</el-button>
                            <el-button v-else-if="!loading" class="flex-main" type="primary" :disabled="dataForm.id==0" @click="handlePublished(true)">发布</el-button>
                            <el-button class="flex-main" type="success" @click="dataFormSubmit">保存</el-button>
                        </div>
                    </el-card>
                    <el-card label="属性" class="wl-margin-bottom-sm">
                        <div slot="header" class="clearfix">
                            <span>属性</span>
                        </div>
                        <el-form-item label="分类" prop="categories">
                            <el-select class="w-full" v-model="dataForm.categories" multiple placeholder="请选择">
                                <treeOptions :options="categoriesTree"></treeOptions>
                            </el-select>
                        </el-form-item>
                        <el-form-item label="排序" prop="sort">
                            <el-input v-model="dataForm.sort" placeholder="排序，从小到大，默认100"></el-input>
                        </el-form-item>
                    </el-card>
                    <el-card class="wl-margin-bottom-sm" :body-style="{padding: '10px'}">
                        <div slot="header" class="flex flex-ai-center">
                            <span class="flex-main">封面图</span>
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleShowMedia('image', 'image')">媒体库</el-button>
                        </div>
                        <el-form-item prop="image" class="wl-margin-bottom-0">
                            <el-upload
                                class="uploader flow-hide"
                                name="files"
                                accept="image/*"
                                :action="uploadAction"
                                :headers="uploadHeader"
                                :show-file-list="false"
                                :on-preview="handlePreview"
                                :on-remove="handleRemove"
                                :on-success="handleUploadCallback">
                                <img v-if="dataForm.image&&dataForm.image.id" :src="baseUrl+dataForm.image.url" class="w-full h-full" style="object-fit: cover;">
                                <i v-else class="el-icon-plus text-50 color-gray box-center"></i>
                            </el-upload>
                        </el-form-item>
                    </el-card>
                    <el-card class="wl-margin-bottom-sm" :body-style="{padding: '10px'}">
                        <div slot="header" class="flex flex-ai-center">
                            <span class="flex-main">视频</span>
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleShowMedia('video', 'video')">媒体库</el-button>
                        </div>
                        <el-form-item prop="image" class="wl-margin-bottom-0">
                            <el-upload
                                class="uploader flow-hide"
                                name="files"
                                accept="video/*"
                                :action="uploadAction"
                                :headers="uploadHeader"
                                :show-file-list="false"
                                :on-preview="handlePreview"
                                :on-remove="handleRemove"
                                :on-success="handleUploadCallback">
                                <img v-if="dataForm.video&&dataForm.video.id" :src="baseUrl+dataForm.video.url" class="w-full h-full" style="object-fit: cover;">
                                <i v-else class="el-icon-plus text-50 color-gray box-center"></i>
                            </el-upload>
                        </el-form-item>
                    </el-card>
                    <el-card label="信息" class="wl-margin-bottom-sm">
                        <div slot="header" class="clearfix">
                            <span>信息</span>
                        </div>
                        <div class="flex flex-ai-center wl-margin-bottom-lg">
                            <div class="flex-main">最近更新</div>
                            <div>{{handleDateView(dataForm.updated_at)||'-'}}</div>
                        </div>
                        <div class="flex flex-ai-center">
                            <div class="flex-main">作者</div>
                            <div>{{dataForm.author.username||'-'}}</div>
                        </div>
                    </el-card>
                    <!-- <el-card>
                        <div slot="header" class="clearfix">
                            <span>预览</span>
                        </div>
                        <div class="article-preview scrollbar">
                            <div v-html="dataForm.content"></div>
                        </div>
                    </el-card> -->
                </el-col>
                
            </el-form>
        </el-row>
        <media :visible.sync="showMedia" :accept.sync="mediaAccept" @select="handleMediaCallback"></media>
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
            loading: true,
            showMedia: false,
            mediaKey: '',
            mediaAccept: '',
            actType: null,
            actTypeCN: [],
            categories: [],
            categoriesTree: [],
            dataForm: {
                id: 0,
                title: '',
                abbr: '',
                slug: '',
                type: 2,
                sort: 100,
                description: '',
                content: '',
                categories: [],
                image: {},
                author: {}
            },
            dataRule: {
                title: [
                    { required: true, message: '标题不能为空', trigger: 'blur' }
                ],
                categories: [
                    { required: true, message: '分类不能为空', trigger: 'blur' }
                ],
                description: [
                    { required: true, message: '描述不能为空', trigger: 'blur' }
                ],
                content: [
                    { required: true, message: '内容不能为空', trigger: 'blur' }
                ]
            }
        }
    },
    computed: {
      userId: {
        get () { return this.$store.state.user.id }
      }
    },
    created () {
    },
    activated () {
        this.loading = true
        if (this.$route.query.slug) {
            this.handleInit(this.$route.query.slug)
        } else {
            this.dataForm.slug = getUUID()
            this.actType = this.$route.query.type || null
            this.dataForm.type = this.$route.query.type || null
            this.handleFetchCategory()
            this.loading = false
        }
    },
    mounted () {
    },
    methods: {
        // 获取详情
        handleInit (slug) {
            this.dataForm.slug = slug || getUUID()
            if (this.dataForm.slug) {
                this.$http.request(['articles_info', this.dataForm.slug], {}, false, true).then(({data}) => {
                    if (data) {
                        if (data.categories && data.categories.length > 0) {
                            data.categories = data.categories.map(v => { return v.id })
                        } else {
                            data.categories = []
                        }
                        this.actType = data.type
                        this.dataForm = data
                        this.handleFetchCategory()
                    }
                }).finally(() => {
                    this.$set(this, 'loading', false)
                })
            } else {
                this.$nextTick(() => {
                    this.$refs['dataForm'].resetFields()
                    this.loading = false
                })
            }
        },
        // 获取分类
        handleFetchCategory() {
            if (!this.actType) {
                this.categories = []
                this.categoriesTree = []
                return
            }
            this.$http.request('category_list', {type: this.actType}, false, true).then(({data}) => {
                if (data && data.length > 0) {                    
                    data.forEach(v => {
                        v.parentId = (v.parent&&v.parent.id) ? v.parent.id : 0
                    })
                    this.categories = data || []
                    this.categoriesTree = treeDataTranslate(data)
                } else {
                    this.categories = []
                    this.categoriesTree = []
                }
            })
        },
        handleShowMedia(key, accept) {
            this.mediaKey = key
            this.mediaAccept = accept || ''
            this.showMedia = true
        },
        // 媒体库选择
        handleMediaCallback(file) {
            console.log(file)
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
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    if (!submitData.views) {
                        submitData.views = 0
                    }
                    if (!submitData.sort) {
                        submitData.sort = 100
                    }
                    if (submitData.id) {
                        this.$http.request(['articles_update', submitData.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.handleInit(data.slug)
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    } else {
                        delete submitData['id']
                        submitData.published_at = null
                        submitData['author'] = this.userId
                        if (!submitData.image.id) {
                            submitData.image = null
                        }
                        this.$http.request('articles_save', submitData, false, true).then(({data}) => {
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
        // 发布
        handlePublished(isPublish) {
            let uri = isPublish ? 'articles_publish' : 'articles_unpublish'
            if (!isPublish) {
                this.$confirm(`取消发布该内容会自动将其更改为草稿，确定要将其取消发布?`, '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                }).then(() => {
                    this.$http.request([uri, this.dataForm.id], {}, false, true).then(({data}) => {
                        if (data && data.id) {
                            this.$message.success('操作成功')
                            this.handleInit(data.slug)
                        }
                    })
                }).catch(() => {})
            } else {
                this.$http.request([uri, this.dataForm.id], {}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('操作成功')
                        this.handleInit(data.slug)
                    }
                })
            }
        }
    }
}
</script>
<style lang="scss" scoped>

</style>