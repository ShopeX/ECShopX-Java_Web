<template>
  <DepositRecordListPage
    title="充值记录"
    outin-type="income"
    back-path="/account/balance"
    back-label="我的余额"
    empty-text="暂无充值记录"
    root-test-id="account-deposit-recharge-records-page"
    :show-income-tag="true"
    :enable-refund="true"
  />
</template>

<script setup lang="ts">
import DepositRecordListPage from '../components/DepositRecordListPage.vue'

definePageMeta({ layout: 'default' })
</script>
