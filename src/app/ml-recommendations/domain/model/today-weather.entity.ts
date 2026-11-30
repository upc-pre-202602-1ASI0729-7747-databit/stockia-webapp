import {ForecastMethod, WeatherCondition} from './demand-forecast.entity';

export type WeatherAction = 'PREPARE_MORE' | 'PREPARE_LESS' | 'KEEP';
export type ThermalProfile = 'WARM' | 'COOL' | 'NEUTRAL';

/** What to do today with one dish because of the weather. */
export interface WeatherRecommendation {
  dishName: string;
  profile: ThermalProfile;
  action: WeatherAction;
  expectedUnits: number;
  usualUnits: number;
  changePercent: number;
  /** WARM_DISH_COLD_DAY, WARM_DISH_RAINY_DAY, WARM_DISH_HOT_DAY, COOL_DISH_HOT_DAY, COOL_DISH_COLD_DAY, MODEL_WEATHER_EFFECT or NO_WEATHER_EFFECT. */
  reason: string;
  suppliesToCheck: string[];
}

/**
 * Weather of today in the restaurant (Open-Meteo) against the usual weather of the month, and the
 * recommendations of the day computed by the API with the demand model.
 * @author DataBit
 */
export class TodayWeather {
  constructor(
    readonly date: string,
    readonly condition: WeatherCondition,
    readonly tempMaxC: number,
    readonly usualTempMaxC: number,
    readonly precipitationMm: number,
    readonly weatherSource: string,
    readonly method: ForecastMethod,
    readonly recommendations: WeatherRecommendation[]
  ) {}

  /** Degrees above (positive) or below (negative) the usual maximum of the month. */
  get degreesAboveUsual(): number {
    return Math.round((this.tempMaxC - this.usualTempMaxC) * 10) / 10;
  }

  /** Recommendations that ask to change the preparation (more or less). */
  get actionable(): WeatherRecommendation[] {
    return this.recommendations.filter(item => item.action !== 'KEEP');
  }
}
