<template>
    <div>
        <div v-for="(option, index) in options" :key="index">
            <el-option            
                :key="option.id"
                :label="option.name"
                :value="option.id">
                <span>
                    <template v-for="lv in (option._level - 1)">&nbsp;&nbsp;&nbsp;&nbsp;</template>
                    {{ option.name }}
                </span>
            </el-option>
            <div v-if="option.children">
                <treeOptions :options="option.children"></treeOptions>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'treeOptions',
    props: {
        options: {
            type: Array,
            default: () => {
                return []
            }
        }

    },
    data() {
        return {
        }
    },
    computed: {
    },
    created () {
    },
    methods: {
    }
}
</script>
<style lang="scss" scoped>
    
</style>
