<template>
    <div>
        <div class="file-image clear">
            <div class="file-image-item" :style="'width: '+size.width+'px;height: '+size.height+'px;'" v-for="(file, index) in imageFiles">
                <el-image size="60" :z-index="5000" class="w-full h-full" fit="cover" :src="file.url" :preview-src-list="srcList"></el-image>
                <div class="file-image-oper">
                    <i class="el-icon-zoom-in wl-margin-right-xs" @click="handlePreview($event, file)"></i>
                </div>
            </div>
        </div>
        <div class="file-doc flex flex-ai-center" v-for="(file, index) in docFiles">
            <a  class="flex-main text-ellipsis" target="_blank" :title="file.fileName" :href="file.url">
                <i class="el-icon-document"></i>&nbsp;{{file.fileName}}
            </a>
        </div>
    </div>
</template>

<script>
export default {
    name: 'files-viewer',
    props: {
        value: {
            type: Array,
            default: () => {
                return []
            }
        },
        size: {
            type: Object,
            default: () => {
                return {
                    width: 100, 
                    height: 100
                }
            }
        }
    },
    model: {
        prop: 'value',
        event: 'setValue'
    },
    data() {
        return {
        }
    },
    computed: {
        fileList: {
            get() {
                return this.value
            },
            set(val) {
                this.$emit('setValue', val)
            }
        },
        imageFiles() {
            let files = this.fileList.filter(val => {
                let fileUrl = val.url || val.fileUrl                
                return val.type == 1 || this.isImageFile(fileUrl)
            })
            return files || []
        },
        docFiles() {
            let files = this.fileList.filter(val => { 
                let fileUrl = val.url || val.fileUrl
                return (val.type == 2 || val.type == 3) || !this.isImageFile(fileUrl)
            })
            return files || []
        },
        srcList() {
            let paths = []
            if (this.imageFiles && this.imageFiles.length > 0) {
                this.imageFiles.forEach(file => {
                    paths.push(file.url)
                })
            }
            return paths
        }
    },
    created () {
    },
    methods: {
        isImageFile(url) {
            if (!url) {
                return false
            }
            //判断是否是图片 - strFilter必须是小写列举
            let filterStr = '.jpeg|.gif|.jpg|.png|.bmp|.pic|.svg|'
            if (url.indexOf('.') > -1) {
                let posi = url.lastIndexOf(".")
                let postfix = url.substring(posi, url.length) + '|'
                postfix = postfix.toLowerCase()
                if(filterStr.indexOf(postfix) > -1) {
                    return true;
                }
            }
            return false;
        },
        // 图片预览
        handlePreview(e, file) {
            e.currentTarget.parentElement.previousElementSibling.firstElementChild.click()
        }
    }
}
</script>
<style lang="scss" scoped>
    .file {
        &-image {
            &.clear:after {
                content: ".";
                display: block;
                clear: both;
                height: 0;
                font-size: 0;
                visibility: hidden;
            }
            &-item {
                position: relative;
                float: left;
                margin-right: 10px;
                margin-bottom: 10px;
                border-radius: 6px;
                overflow: hidden;
                &:after { 
                    content: '';
                    position: absolute;
                    width: 100%;
                    height: 100%;
                    left: 0;
                    top: 0;
                    background: rgba(0,0,0,0.5);
                    z-index: 10;
                    display: none;
                }
                &:hover .file-image-oper { display: block;}
                &:hover:after { display: block;}
            }
            &-oper { 
                position: absolute;
                width: 100%;
                text-align: center;
                top: 50%;
                left: 50%;
                transform: translate(-50%,-50%);
                color: #fff;
                font-size: 20px;
                display: none;
                cursor: pointer;
                z-index: 100;
            }
        }
        &-doc {
        }
        &-upload {
        }
    }
</style>
