export enum EAddEditUnitDatePriority {
  Month = 1,
  Day,
}

export const unitFormDefaultValues = {
  property: "",
  unit_size: "",
  bathroom_count: "",
  quantity: "",
  inner_room_count: "",
  guest_count_adult: "",
  guest_count_child: "",
  child_max_ages: ["0"],
  unit_category: "",
  lang: "",
  entries: null,
  base_price: "",
  currency: "",
  facilities: [],
  selectedFacilities: [],
  unitBeds: [],
  unitRateplans: [],
  dialog: {
    year: new Date(),
    amount: "",
    month: new Date().getMonth(),
    to_date: new Date(),
    from_date: new Date(),
    priority: EAddEditUnitDatePriority.Month,
  },
  prices: [],
};
