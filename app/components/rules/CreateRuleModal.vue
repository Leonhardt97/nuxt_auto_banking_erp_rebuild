<script setup lang="ts">
// LIB: https://ui.nuxt.com/docs/components/form
// Skal tilføje validering, se lib om forms
// Måske have UModal direkte i rules.vue og UStepper som komponent?

import * as z from 'zod'
import { completeRuleSchema } from '~/schemas/rules'
import type { StepperItem, FormSubmitEvent } from '@nuxt/ui'

const toast = useToast()
const currentStep = ref(1)
const isSubmitting = ref(false)
const active = ref(0)
const stepper = useTemplateRef('stepper')
const useCpr = ref(false)
const notify = ref(false)

type Schema = z.output<typeof completeRuleSchema>

const state = reactive<Partial<Schema>>({
  basicInfo: {
    ruleType: 'default',
    active: true,
    tags: [],
    bankAccounts: [],
  },
  matchingCriteria: {
    transactionText: [],
    counterParty: [],
    transactionType: [],
    amountMin: undefined,
    amountMax: undefined,
  },
  accountingInfo: {
    accountPrimary: '',
    accountSecondary: '',
    accountTertiary: '',
    postingText: '',
    cpr: 'none',
    cprNumber: '',
    notifyTo: '',
    note: '',
    attachmentName: '',
    attachmentMimetype: '',
    attachmentData: undefined,
  }
})

// Stepper configuration
const stepperItems = [
  {
    slot: 'basicInfo' as const,
    title: 'Start',
    description: 'Regeltype og status'
  },
  {
    slot: 'matchingCriteria' as const,
    title: 'Søgekriterier',
    description: 'Søgeord til matching af transaktioner'
  },
  {
    slot: 'accountingInfo' as const,
    title: 'Kontering',
    description: 'Oplysninger til bogføring'
  }
] satisfies StepperItem[]

// Options
const { data: ruleTypeOptions } = await useFetch('/api/rule-types', {
  default: () => [
    { label: 'Standard regel', value: 'default' },
    { label: 'Undtagelse', value: 'exception' },
    { label: 'Engangsregel', value: 'temporary' }
  ]
})

const cprTabItems = [{
  label: 'Scan fra transaktion',
  value: 'dynamic'
}, {
  label: 'Skriv CPR-nummer',
  value: 'static'
}, {
  label: 'Ingen',
  value: 'none'
}]

const { data: transactionTypeOptions } = await useFetch('/api/transaction-types', {
  default: () => [
    { label: 'Indbetaling', value: 'credit' },
    { label: 'Udbetaling', value: 'debit' },
    { label: 'Overførsel', value: 'transfer' }
  ]
})

const { data: ruleTagsOptions } = await useFetch('/api/tags', { 
  default: () => [
    { id: 1, name: 'Daglige udgifter', color: '#3B82F6' },
    { id: 2, name: 'Løn', color: '#10B981' },
    { id: 3, name: 'Gebyrer', color: '#F59E0B' },
    { id: 4, name: 'Investering', color: '#8B5CF6' }
  ]
})

const { data: bankAccountOptions } = await useFetch('/api/bank-accounts', {
  default: () => [
    { id: 'DK1234567890123456', name: 'Forretningskonto - Danske Bank' },
    { id: 'DK2345678901234567', name: 'Lønkonto - Nordea' },
    { id: 'DK3456789012345678', name: 'Investeringskonto - Jyske Bank' }
  ]
})

function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (file) {
    state.accountingInfo.attachmentData = file
    state.accountingInfo.attachmentName = file.name
    state.accountingInfo.attachmentMimetype = file.type
  }
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  isSubmitting.value = true

  console.log('Submitting rule:', event)

  try {
    const response = await $fetch('/api/rules', {
      method: 'POST',
      body: {
        ...event,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    })

    // Show success notification
    toast.add({
      title: 'Regel oprettet',
      description: 'Konteringsreglen blev oprettet',
      color: 'success'
    })
    
  } catch (error) {
    console.error('Error creating rule:', error)
    toast.add({
      title: 'Fejl',
      description: 'Der opstod en fejl ved oprettelse af reglen',
      color: 'error'
    })
  } finally {
    isSubmitting.value = false
  }
}

</script>

<template>
  <UModal
    :ui="{ footer: 'justify-end' }"
    title="Opret ny konteringsregel"
    description="Tekst"
    >
    
    <UButton
      label="Opret regel"
      color="primary"
      icon="i-lucide-plus"
      variant="subtle"
    />
    
    <template #content>
      <UForm
        ref="form"
        :state="state"
        :schema="completeRuleSchema"
        @submit="onSubmit"
      >
        <UStepper
          v-model="active"
          ref="stepper"
          :items="stepperItems"
        >
          <template #basicInfo>
            <Placeholder class="aspect-video">
              Det her er { item?.title }-trinnet
            </Placeholder>

            <UFormField label="Regeltype" required>
              <USelect 
                v-model="state.basicInfo.ruleType"
                :options="ruleTypeOptions"
                placeholder="Vælg regeltype"
              />
            </UFormField>

            <UFormField label="Status">
              <USwitch v-model="state.basicInfo.active" />
            </UFormField>

            <UFormField label="Bankkonti">
              <USelectMenu
                v-model="state.basicInfo.bankAccounts"
                :options="bankAccountOptions"
                option-attribute="name"
                value-attribute="id"
                multiple
                placeholder="Vælg bankkonti..."
                searchable
              />
            </UFormField>

            <UFormField label="Tags">
              <USelectMenu
                v-model="state.basicInfo.tags"
                :items="ruleTagsOptions"
                value-key="name"
                multiple
                placeholder="Vælg tags..."
                searchable
              />
            </UFormField>
          </template>

          <template #matchingCriteria>
            <Placeholder class="aspect-video">
              Det her er { item?.title }-trinnet
            </Placeholder>

            <UFormField label="Transaktionstekst">
              <UInputTags
                v-model="state.matchingCriteria.transactionText"
                placeholder="Afgræns tekst med komma, mellemrum eller tab"
              />
            </UFormField>

            <UFormField label="Modpart">
              <UInput
                v-model="state.matchingCriteria.counterParty"
                placeholder="Afsender/modtagers navn"
              />
            </UFormField>

            <UFormField label="Transaktionstype">
              <USelect
                v-model="state.matchingCriteria.transactionType"
                :options="transactionTypeOptions"
              />
            </UFormField>

            <UFormField label="Beløbsinterval">
              <UInputNumber
                v-model="state.matchingCriteria.amountMin"
                locale="da-DK"
                currency="DKK"
                placeholder="Minimum"
                :increment="false"
                :decrement="false"
                :min="0"
              />
              <UInputNumber
                v-model="state.matchingCriteria.amountMax"
                locale="da-DK"
                currency="DKK"
                placeholder="Maksimum"
                :increment="false"
                :decrement="false"
                :min="0"
              />
            </UFormField>

          </template>

          <template #accountingInfo>
            <Placeholder class="aspect-video">
              Det her er { item?.title }-trinnet
            </Placeholder>

            <UFormField label="Artskonto">
              <UInput
                v-model="state.accountingInfo.accountPrimary"
                placeholder="Indtast her"
              />
            </UFormField>

            <UFormField label="PSP-element">
              <UInput
                v-model="state.accountingInfo.accountSecondary"
                placeholder="Indtast her"
              />
            </UFormField>

            <UFormField label="Omkostningssted">
              <UInput
                v-model="state.accountingInfo.accountTertiary"
                placeholder="Indtast her"
              />
            </UFormField>

            <UFormField label="Posteringstekst">
              <UInput
                v-model="state.accountingInfo.postingText"
                placeholder="Indtast her"
              />
            </UFormField>

            <UFormField label="CPR-bogføring">
              <USwitch
                label="Bogfør med CPR-nummer?"
                v-model="useCpr"
              />
              <UTabs
                v-if="useCpr"
                v-model="state.accountingInfo.cpr"
                :items="cprTabItems"
              />
              <UInput
                v-if="useCpr && state.accountingInfo.cpr === 'static'"
                v-model="state.accountingInfo.cprNumber"
                placeholder="Indtast CPR-nummer"
              />
            </UFormField>

            <UFormField label="Notifikationer">
              <USwitch
                label="Send notifikation ved match?"
                v-model="notify"
              />
              <UInput
                v-if="notify"
                v-model="state.accountingInfo.notifyTo"
                placeholder="E-mailadresse til notifikationer"
              />
            </UFormField>

            <UFormField label="Vedhæftning">
              <UFileInput
                @change="handleFileUpload"
                :accept="'.pdf,.doc,.docx,.jpg,.png'"
                placeholder="Vælg en fil..."
              />
            </UFormField>

            <UFormField label="Interne noter">
              <UTextarea
                v-model="state.accountingInfo.note"
                placeholder="Tilføj evt. note"
              />
            </UFormField>

          </template>
        </UStepper>
      </UForm>
    </template>

    <template #footer>
      <UButton
        v-if="currentStep > 1"
        label="Tilbage"
        color="neutral"
        variant="ghost"
        @click="stepper?.prev()"
        :disabled="!stepper?.hasPrev"
      />
          
      <UButton
        @click="stepper?.next()"
        :disabled="!stepper?.hasNext"
      >
        Næste
      </UButton>
      
      <UButton
        type="submit"
        color="primary"
        :disabled="stepper?.hasNext"
        :loading="isSubmitting"
      >
        Opret regel
      </UButton>
    </template>
  </UModal>
</template>