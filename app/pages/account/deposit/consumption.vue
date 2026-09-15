<template>
  <DepositRecordListPage
    title="消费记录"
    outin-type="outcome"
    back-path="/account/balance"
    back-label="我的余额"
    empty-text="暂无消费记录"
    root-test-id="account-deposit-consumption-page"
  />
</template>

<script setup lang="ts">
import DepositRecordListPage from '../components/DepositRecordListPage.vue'

definePageMeta({ layout: 'default' })
</script>
