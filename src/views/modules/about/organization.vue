<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="60px">
                <el-col :span="24">
                    <el-card class="wl-margin-bottom-sm">
                        <div slot="header" class="clearfix">
                            <span class="text-bold">组织机构</span>
                        </div>
                        <el-form-item prop="content">
                            <tinymce v-model="dataForm.organization"></tinymce>
                        </el-form-item>
                    </el-card>
                    <el-card class="wl-margin-bottom-sm">
                        <div class="flex flex-ai-center">
                            <el-button class="flex-main" type="success" @click="dataFormSubmit">保存</el-button>
                            <el-button class="flex-main" @click="handleCancel">取消</el-button>
                        </div>
                    </el-card>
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
            cachedIndex: null,
            dataForm: {
                company: '',
                organization: '',
                qualification: [{
                    name: '',
                    thumb: null,
                    sort: 0,
                    __component: "sections.qualification"
                }]
            },
            dataRule: {
            }
        }
    },
    created () {
    },
    activated () {
        this.handleInit()
    },
    mounted () {
    },
    methods: {
        // 获取详情
        handleInit (id) {
            this.$http.request('about', {}, false, true).then(({data}) => {
                if (data) {
                    this.dataForm = data
                }
            }).catch((e) => {
                
            })
        },
        handleSetCached(e) {
            this.cachedIndex = e.currentTarget.dataset.idx
        },
        // 上传完成回调
        handleUploadCallback(res, file, fileList) {
            if (res && res.length > 0) {
                let file = res[0]
                this.$set(this.dataForm.qualification[this.cachedIndex], 'thumb', file)
            }
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        handleAddItem() {
            this.dataForm.qualification.push({
                name: '',
                thumb: null,
                sort: 0,
                __component: "sections.qualification"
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
                    submitData.qualification.forEach((v, k) => {
                        if (!isErr && (!v.thumb || !v.thumb.id)) {
                            this.$message.error('公司资质-'+(k+1)+'图片不能为空')
                            isErr = true
                        }
                    })
                    if (isErr) {
                        return
                    }
                    delete submitData['author']
                    submitData.qualification.forEach(v => {
                        v.sort = (+v.sort||0)
                    })
                    this.$http.request('about_save', submitData, false, true).then(({data}) => {
                        if (data && data.id) {
                            this.$message.success('保存成功')
                        } else {
                            this.$message.error(data.msg)
                        }
                    })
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
