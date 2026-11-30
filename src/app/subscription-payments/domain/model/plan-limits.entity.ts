export class PlanLimits {
  constructor(
    readonly planName: string,
    readonly maxUsers: number | null,
    readonly maxSupplies: number | null,
    readonly demandForecast: boolean,
    readonly iotSensors: boolean
  ) {}

  /** Limits of the free plan, used until the API answers. */
  static readonly ESENCIAL = new PlanLimits('Esencial', 1, 50, false, false);

  allowsUsers(currentUsers: number): boolean {
    return this.maxUsers === null || currentUsers < this.maxUsers;
  }

  allowsSupplies(currentSupplies: number): boolean {
    return this.maxSupplies === null || currentSupplies < this.maxSupplies;
  }
}
