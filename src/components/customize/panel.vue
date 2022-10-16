<template>
    <div class="panel">
        <div class="panel-heading" :align="headerAlign">
            <span class="tools fa" :class="isCollapse?'fa-chevron-down':'fa-chevron-up'" @click="isCollapse=!isCollapse"></span>
            <slot name="title">{{title}}</slot>
        </div>
        <transition 
            v-on:before-enter="beforeEnter"
            v-on:enter="enter"
            v-on:after-enter="afterEnter"
            v-on:before-leave="beforeLeave"
            v-on:leave="leave"
            v-on:after-leave="afterLeave"
            v-bind:css="false">
            <div v-show="isCollapse" class="panel-body">
                <slot></slot>
            </div>
        </transition>
    </div>
</template>

<script>
export default {
    name: 'panel',
    props: {
        headerAlign: {
            type: String,
            default: 'left'
        },
        title: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            show: true,
            isCollapse: true,
            chevronIcon: 'fa-chevron-down'
        }
    },
    methods: {
        beforeEnter (el) {
            if (!el.dataset) el.dataset = {};
            el.dataset.oldPaddingTop = el.style.paddingTop;
            el.dataset.oldPaddingBottom = el.style.paddingBottom;
            el.style.height = '0';
            el.style.paddingTop = 0;
            el.style.paddingBottom = 0;
        },
        enter (el, done) {
            el.dataset.oldOverflow = el.style.overflow;
            if (el.scrollHeight !== 0) {
              el.style.height = el.scrollHeight + 'px';
              el.style.paddingTop = el.dataset.oldPaddingTop;
              el.style.paddingBottom = el.dataset.oldPaddingBottom;
            } else {
              el.style.height = '';
              el.style.paddingTop = el.dataset.oldPaddingTop;
              el.style.paddingBottom = el.dataset.oldPaddingBottom;
            }
            el.style.overflow = 'hidden';
        },
        afterEnter (el) {
            el.style.height = '';
            el.style.overflow = el.dataset.oldOverflow;
        },
        beforeLeave (el) {
            if (!el.dataset) el.dataset = {};
            el.dataset.oldPaddingTop = el.style.paddingTop;
            el.dataset.oldPaddingBottom = el.style.paddingBottom;
            el.dataset.oldOverflow = el.style.overflow;
            el.style.height = el.scrollHeight + 'px';
            el.style.overflow = 'hidden';
        },
        leave (el, done) {
            if (el.scrollHeight !== 0) {
              el.style.height = 0;
              el.style.paddingTop = 0;
              el.style.paddingBottom = 0;
            }
            // el.style.height = 0;
        },
        afterLeave(el) {
            el.style.height = '';
            el.style.overflow = el.dataset.oldOverflow;
            el.style.paddingTop = el.dataset.oldPaddingTop;
            el.style.paddingBottom = el.dataset.oldPaddingBottom;
        }
    }
}
</script>
<style lang="scss" scoped>
    .panel {
        &-heading {
            position: relative;
            padding: 10px 15px;
            border-bottom: 1px solid transparent;
            border-top-left-radius: 3px;
            border-top-right-radius: 3px;
            border-color: #eff2f7;
            font-size: 16px;
            font-weight: 300;
            .tools {
                color: #a7a7a7;
                font-size: 12px;
                cursor: pointer;
                position: absolute;top: 50%;transform: translateY(-50%);right: 15px;
            }
        }
        &-body {
            transition: .3s height ease;
        }
    }
</style>
