import type {
  IDefaultDistributor,
  IDistributorIsValidResponse,
} from '~/types/api/distributor'

export class DistributorTransformer {
  static toDefaultDistributor(data: IDistributorIsValidResponse | null | undefined) {
    if (!data || data.distributor_id == null || data.distributor_id === '') {
      return null
    }

    const distributor: IDefaultDistributor = {
      distributorId: String(data.distributor_id),
      name: String(data.name || data.store_name || ''),
      storeName: String(data.store_name || data.name || ''),
      logo: String(data.logo || ''),
      address: String(data.address || data.store_address || ''),
      phone: String(data.mobile || data.phone || ''),
      companyId: String(data.company_id ?? ''),
      isValid: String(data.is_valid) === 'true' || data.is_valid === true,
    }

    return distributor
  }
}
