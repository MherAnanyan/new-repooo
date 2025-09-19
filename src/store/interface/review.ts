import { EReviewState } from "store/enums";
import { ILanguage } from "./common";

export interface IReviewInitialState {
  reviews: IReview | null;
}

export interface IReviewEntry {
  id: number;
  language_id: ILanguage;
  positive_text: string;
  negative_text: string;
  overall_text: string;
  review: number;
}

export interface IReviewRating {
  id: number;
  type: number;
  rating: number;
  review: number;
}

export interface IReviewResponse {
  customer_id: number;
  reservation_id: number;
  property: number;
  entries: IReviewEntry[];
  ratings: IReviewRating[];
}

export interface IReviewRequest extends IReview {}

export interface IReview {
  id: number;
  customer_id: number;
  reservation_id: number;
  state: EReviewState;
  propertyId: number;
  propertyName: string;
  unitId: number;
  unitName: string;
  entries: IReviewEntry[];
  ratings: IReviewRating;
  negative_text: string;
  overall_text: string;
  positive_text: string;
  createdDate: string;
  updatedDate: string;
}

export interface IReviewStateRequest {
  id: number;
  state: EReviewState;
}
