import {BaseEntity} from '../../../shared/domain/model/base-entity';
import {IngredientNeed} from '../../../stock-management/domain/services/stock-allocation';

/** A supply a dish consumes per portion (quantity as exact text). */
export interface RecipeIngredient extends IngredientNeed {
  inventoryItemId: number;
  inventoryItemName: string;
  quantityRequired: string;
  unit: string;
}

/**
 * A dish of the menu and the supplies it consumes each time it is sold. Its price is the sum of its
 * ingredients, calculated by the API; salePrice is the menu price set by the administrator (null while
 * it is not set), used for the earnings of the dashboard.
 * @author DataBit
 */
export class Recipe implements BaseEntity {
  #id: number;
  #dishName: string;
  #active: boolean;
  #ingredients: RecipeIngredient[];
  #price: number;
  #salePrice: number | null;

  constructor(recipe: {id?: number; dishName?: string; active?: boolean; ingredients?: RecipeIngredient[]; price?: number;
    salePrice?: number | null}) {
    this.#id = recipe.id ?? 0;
    this.#dishName = recipe.dishName ?? '';
    this.#active = recipe.active ?? true;
    this.#ingredients = recipe.ingredients ?? [];
    this.#price = recipe.price ?? 0;
    this.#salePrice = recipe.salePrice ?? null;
  }

  get id(): number { return this.#id; }
  set id(value: number) { this.#id = value; }
  get dishName(): string { return this.#dishName; }
  set dishName(value: string) { this.#dishName = value; }
  get active(): boolean { return this.#active; }
  get ingredients(): RecipeIngredient[] { return this.#ingredients; }
  set ingredients(value: RecipeIngredient[]) { this.#ingredients = value; }
  get price(): number { return this.#price; }
  get salePrice(): number | null { return this.#salePrice; }

  /** Profit of one portion at menu price (null without sale price). */
  get unitProfit(): number | null {
    return this.#salePrice === null ? null : Math.round((this.#salePrice - this.#price) * 100) / 100;
  }

  /** Share of the menu price that the ingredients cost, in percent (null without sale price). */
  get foodCostPercent(): number | null {
    return this.#salePrice ? Math.round((this.#price / this.#salePrice) * 100) : null;
  }

  /** A recipe needs a dish name and at least one ingredient (same rule as the API). */
  get isComplete(): boolean {
    return this.#dishName.trim().length > 0 && this.#ingredients.length > 0;
  }
}
