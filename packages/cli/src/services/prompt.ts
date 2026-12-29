import prompts, { type PromptObject } from 'prompts'

type PromptOption = PromptObject<string>

export const usePrompts = async (option: PromptOption | PromptOption[]) => {
  const result = await prompts(option)
  return Array.isArray(option) ? result : result[option.name as keyof typeof result]
}

type DefaultPromptOptions = Omit<Omit<PromptOption, 'name'>, 'type'>

export const useInputPrompts = (options: DefaultPromptOptions) =>
  usePrompts({ ...options, name: 'inputKey', type: 'text' })

export const useCheckboxPrompts = (options: DefaultPromptOptions) =>
  usePrompts({ ...options, name: 'checkboxKey', type: 'multiselect' })

export const useConfirmPrompts = (options: DefaultPromptOptions) =>
  usePrompts({ ...options, name: 'confirmKey', type: 'confirm' })
