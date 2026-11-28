import {
  triggerCalc,
  calculateMotorPremium,
  isCommercialVehicle,
} from "../calculations/motorCalculations";

let tariffDebounceTimer = null;

export const fetchTariffRates = async (setValue, getValues, delayMs = 250) => {
  if (tariffDebounceTimer) clearTimeout(tariffDebounceTimer);

  tariffDebounceTimer = setTimeout(async () => {
    if (typeof getValues !== "function" || typeof setValue !== "function")
      return;

    const class_sub_type =
      getValues("motor_class_sub_type_id") || getValues("class_sub_type") || "";
    const motor_vehicle_usage_id =
      getValues("motor_vehicle_usage_id") || getValues("vehicle_usage") || "";
    const coverage_type =
      getValues("coverage_type") || getValues("cert_type") || "";
    const power = getValues("power") || "";
    const set_capacity = getValues("set_capacity") || "";
    const bus_type = getValues("bus_type") || "";
    const driver_qty = getValues("driver_qty") || "";
    const passenger_qty = getValues("passenger_qty") || "";
    const helper_qty = getValues("helper_qty") || "";
    const conductor_qty = getValues("conductor_qty") || "";
    const supervisor_qty = getValues("supervisor_qty") || "";

    const apiBase = (
      process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://127.0.0.1:8000/api"
    ).replace(/\/+$/, "");
    let token = "";
    if (typeof window !== "undefined") {
      try {
        const { getSession } = await import("next-auth/react");
        const session = await getSession();
        token = session?.accessToken || "";
      } catch (e) {}
      if (!token) {
        token =
          localStorage.getItem("auth_token") ||
          localStorage.getItem("token") ||
          sessionStorage.getItem("token") ||
          "";
      }
    }

    const params = new URLSearchParams({
      motor_class_sub_type_id: String(class_sub_type),
      motor_vehicle_usage_id: String(motor_vehicle_usage_id),
      class_sub_type: String(class_sub_type),
      vehicle_usage: String(motor_vehicle_usage_id),
      coverage_type: String(coverage_type),
      power: String(power),
      set_capacity: String(set_capacity),
      bus_type: String(bus_type),
      driver_qty: String(driver_qty),
      passenger_qty: String(passenger_qty),
      helper_qty: String(helper_qty),
      conductor_qty: String(conductor_qty),
      supervisor_qty: String(supervisor_qty),
    });

    try {
      const res = await fetch(
        `${apiBase}/v1/uw-tarrifs/check-vehicle-type?${params.toString()}`,
        {
          headers: {
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        },
      );
      if (res.ok) {
        const json = await res.json();
        const data = json?.data;
        if (data) {
          if (data.own_dp_basic !== undefined)
            setValue("own_dp_basic", String(data.own_dp_basic));
          if (data.act_liability !== undefined)
            setValue("act_liability", String(data.act_liability));
          if (data.passenger_rate !== undefined)
            setValue("passenger_rate", String(data.passenger_rate));
          if (data.driver_rate !== undefined)
            setValue("driver_rate", String(data.driver_rate));
          if (data.helper_rate !== undefined)
            setValue("helper_rate", String(data.helper_rate));
          if (data.conductor_rate !== undefined)
            setValue("conductor_rate", String(data.conductor_rate));
          if (data.supervisor_rate !== undefined)
            setValue("supervisor_rate", String(data.supervisor_rate));
          if (data.cyclone !== undefined) {
            setValue("flood_cyclone_rate", String(data.cyclone));
            setValue("cyclone", String(data.cyclone));
          }
          if (data.earthcue !== undefined) {
            setValue("earthquake_rate", String(data.earthcue));
            setValue("earthcue", String(data.earthcue));
          }
          if (data.fire !== undefined) setValue("fire_rate", String(data.fire));
          if (data.theft !== undefined)
            setValue("theft_rate", String(data.theft));

          if (data.motor_comprehensive_liability_configs) {
            const checkboxKeys = [
              "ncb_1st_year",
              "ncb_2nd_year",
              "ncb_3rd_year",
              "claim_loading_1st_time",
              "claim_loading_2nd_time",
              "claim_loading_3rd_time",
            ];
            Object.entries(data.motor_comprehensive_liability_configs).forEach(
              ([key, val]) => {
                if (val !== undefined && val !== null) {
                  if (checkboxKeys.includes(key)) {
                    setValue(`${key}_rate`, String(val));
                  } else {
                    setValue(key, String(val));
                  }
                }
              },
            );
          }
          calculateMotorPremium(setValue, getValues);
        }
      }
    } catch (err) {
      console.warn("Error fetching tariff rates:", err);
    }
  }, delayMs);
};

export const isComprehensiveCoverage = (watch) => {
  const cov =
    typeof watch === "function"
      ? watch("coverage_type") || watch("cert_type")
      : watch?.coverage_type || watch?.cert_type;
  const rawCov = Array.isArray(cov)
    ? cov.join(" ")
    : typeof cov === "object" && cov !== null
      ? cov?.value || cov?.label || ""
      : cov || "";
  const covStr = String(rawCov).toLowerCase();
  return (
    !covStr.includes("liability") &&
    (covStr.includes("comprehensive") || covStr === "")
  );
};

export const isCommercialVehicleUsage = (watch) => {
  const usage =
    typeof watch === "function"
      ? watch("motor_vehicle_usage_id") || watch("vehicle_usage")
      : watch?.motor_vehicle_usage_id || watch?.vehicle_usage;
  const cerType =
    typeof watch === "function"
      ? watch("motor_cer_type")
      : watch?.motor_cer_type;
  return isCommercialVehicle(usage, cerType);
};

export const isTaxExemptionVisible = (watch) => {
  return isComprehensiveCoverage(watch) && !isCommercialVehicleUsage(watch);
};

export const isNcb1stYearVisible = (watch) => {
  if (!isComprehensiveCoverage(watch)) return false;
  const ncb2 =
    typeof watch === "function" ? watch("ncb_2nd_year") : watch?.ncb_2nd_year;
  const ncb3 =
    typeof watch === "function" ? watch("ncb_3rd_year") : watch?.ncb_3rd_year;
  return !(
    ncb2 === true ||
    ncb2 === "true" ||
    ncb3 === true ||
    ncb3 === "true"
  );
};

export const isNcb2ndYearVisible = (watch) => {
  if (!isComprehensiveCoverage(watch)) return false;
  const ncb1 =
    typeof watch === "function" ? watch("ncb_1st_year") : watch?.ncb_1st_year;
  const ncb3 =
    typeof watch === "function" ? watch("ncb_3rd_year") : watch?.ncb_3rd_year;
  return !(
    ncb1 === true ||
    ncb1 === "true" ||
    ncb3 === true ||
    ncb3 === "true"
  );
};

export const isNcb3rdYearVisible = (watch) => {
  if (!isComprehensiveCoverage(watch)) return false;
  const ncb1 =
    typeof watch === "function" ? watch("ncb_1st_year") : watch?.ncb_1st_year;
  const ncb2 =
    typeof watch === "function" ? watch("ncb_2nd_year") : watch?.ncb_2nd_year;
  return !(
    ncb1 === true ||
    ncb1 === "true" ||
    ncb2 === true ||
    ncb2 === "true"
  );
};

export const isNcb1stYearChecked = (watch) => {
  const ncb1 =
    typeof watch === "function" ? watch("ncb_1st_year") : watch?.ncb_1st_year;
  const c1 =
    typeof watch === "function"
      ? watch("claim_loading_1st_time")
      : watch?.claim_loading_1st_time;
  const c2 =
    typeof watch === "function"
      ? watch("claim_loading_2nd_time")
      : watch?.claim_loading_2nd_time;
  const c3 =
    typeof watch === "function"
      ? watch("claim_loading_3rd_time")
      : watch?.claim_loading_3rd_time;
  return (
    ncb1 === true ||
    ncb1 === "true" ||
    c1 === true ||
    c1 === "true" ||
    c2 === true ||
    c2 === "true" ||
    c3 === true ||
    c3 === "true"
  );
};

export const isClaimLoading1stVisible = (watch) => {
  if (!isComprehensiveCoverage(watch)) return false;
  if (!isNcb1stYearChecked(watch)) return false;
  const c2 =
    typeof watch === "function"
      ? watch("claim_loading_2nd_time")
      : watch?.claim_loading_2nd_time;
  const c3 =
    typeof watch === "function"
      ? watch("claim_loading_3rd_time")
      : watch?.claim_loading_3rd_time;
  return !(c2 === true || c2 === "true" || c3 === true || c3 === "true");
};

export const isClaimLoading2ndVisible = (watch) => {
  if (!isComprehensiveCoverage(watch)) return false;
  if (!isNcb1stYearChecked(watch)) return false;
  const c1 =
    typeof watch === "function"
      ? watch("claim_loading_1st_time")
      : watch?.claim_loading_1st_time;
  const c3 =
    typeof watch === "function"
      ? watch("claim_loading_3rd_time")
      : watch?.claim_loading_3rd_time;
  return !(c1 === true || c1 === "true" || c3 === true || c3 === "true");
};

export const isClaimLoading3rdVisible = (watch) => {
  if (!isComprehensiveCoverage(watch)) return false;
  if (!isNcb1stYearChecked(watch)) return false;
  const c1 =
    typeof watch === "function"
      ? watch("claim_loading_1st_time")
      : watch?.claim_loading_1st_time;
  const c2 =
    typeof watch === "function"
      ? watch("claim_loading_2nd_time")
      : watch?.claim_loading_2nd_time;
  return !(c1 === true || c1 === "true" || c2 === true || c2 === "true");
};

export const resolveVehicleName = (val) => {
  if (!val) return "";
  const strVal = String(val).trim();
  const idToNameMap = {
    1: "Car / Sedan",
    2: "SUV",
    3: "Jeep",
    4: "Station Wagon",
    5: "Microbus (Private)",
    6: "Pickup (Own Goods)",
    7: "Truck / Lorry (Own Goods)",
    8: "Motorcycle",
    9: "Scooter",
    10: "Pickup (Commercial)",
    11: "Truck",
    12: "Lorry",
    13: "Covered Van",
    14: "Tanker",
    15: "Trailer",
    16: "Bus",
    17: "Minibus",
    18: "Coach",
    19: "Taxi",
    20: "Rent-a-Car",
    21: "Auto Rickshaw / CNG",
    22: "Ambulance",
    23: "Crane",
    24: "Excavator",
    25: "Loader",
    26: "Dumper",
    27: "Road Roller",
    28: "Fire Service Vehicle",
    29: "Hearse",
    30: "Mobile Plant / Mobile Shop",
  };
  if (idToNameMap[strVal]) return idToNameMap[strVal];
  return strVal;
};

export const resolveCapacityType = (vehicleVal, usageVal, formCapType) => {
  if (formCapType && String(formCapType).trim() !== "") {
    return String(formCapType).toLowerCase().trim();
  }
  const vehicle = resolveVehicleName(vehicleVal);
  const vLower = String(vehicle || "").toLowerCase();
  const uStr = String(usageVal || "").toLowerCase();
  const isComm = uStr === "2" || uStr.includes("commercial");
  const isPriv = uStr === "1" || uStr.includes("private");

  if (
    vLower.includes("bus") ||
    vLower.includes("minibus") ||
    vLower.includes("coach")
  ) {
    return "seat";
  }
  if (vLower.includes("trailer")) {
    return "trailer_count";
  }

  if (!isComm && !isPriv) {
    if (
      vLower.includes("motorcycle") ||
      vLower.includes("scooter") ||
      vLower.includes("cng") ||
      vLower.includes("rickshaw")
    )
      return "cc";
    if (
      vLower.includes("truck") ||
      vLower.includes("lorry") ||
      vLower.includes("tanker") ||
      vLower.includes("van") ||
      vLower.includes("pickup")
    )
      return "ton";
    if (
      vLower.includes("car") ||
      vLower.includes("sedan") ||
      vLower.includes("suv") ||
      vLower.includes("jeep")
    )
      return "cc";
    return "";
  }

  if (isPriv) {
    if (
      ["Pickup (Own Goods)", "Truck / Lorry (Own Goods)"].includes(vehicle) ||
      vLower.includes("pickup") ||
      vLower.includes("truck") ||
      vLower.includes("lorry")
    )
      return "ton";
    if (
      [
        "Car / Sedan",
        "SUV",
        "Jeep",
        "Station Wagon",
        "Microbus (Private)",
        "Motorcycle",
        "Scooter",
      ].includes(vehicle) ||
      vLower.includes("car") ||
      vLower.includes("sedan") ||
      vLower.includes("suv") ||
      vLower.includes("jeep") ||
      vLower.includes("station wagon") ||
      vLower.includes("microbus") ||
      vLower.includes("motorcycle") ||
      vLower.includes("scooter")
    ) {
      return "cc";
    }
    return "none";
  }

  if (vLower.includes("auto rickshaw") || vLower.includes("cng")) return "cc";
  if (
    [
      "Pickup (Commercial)",
      "Truck",
      "Lorry",
      "Covered Van",
      "Tanker",
      "Road Roller",
    ].includes(vehicle) ||
    vLower.includes("pickup") ||
    vLower.includes("truck") ||
    vLower.includes("lorry") ||
    vLower.includes("covered van") ||
    vLower.includes("tanker") ||
    vLower.includes("road roller")
  ) {
    return "ton";
  }
  return "none";
};

export const getVehicleCapacityConfig = (capacityType) => {
  const cap = String(capacityType || "")
    .toLowerCase()
    .trim();

  if (cap === "cc") {
    return {
      label: "Engine Capacity (CC)",
      placeholder: "Enter CC (e.g. 1500)",
      unit: "cc",
    };
  }

  if (cap === "ton") {
    return {
      label: "Carrying Capacity (Ton)",
      placeholder: "Enter Ton (e.g. 1.5 or 5)",
      unit: "ton",
    };
  }

  if (cap === "seat") {
    return {
      label: "Seat Capacity",
      placeholder: "Enter seat capacity",
      unit: "seat",
    };
  }

  if (cap === "trailer_count") {
    return {
      label: "Trailer Count",
      placeholder: "Enter trailer count",
      unit: "trailer_count",
    };
  }

  return {
    label: "H.P / C.C / Tonnage",
    placeholder: "e.g., 1500 CC or 1.5 Ton",
    unit: "mixed",
  };
};

export const isPowerFieldVisible = (watch) => {
  const getVal = (f) => (typeof watch === "function" ? watch(f) : watch?.[f]);
  const vehicle = getVal("class_sub_type") || getVal("motor_class_sub_type_id");
  const usage = getVal("vehicle_usage") || getVal("motor_vehicle_usage_id");
  const capType = getVal("capacity_type");

  const resolved = resolveCapacityType(vehicle, usage, capType);
  if (resolved === "seat" || resolved === "trailer_count") {
    return false;
  }
  return true;
};

export const motorUnderwritingLayoutConfig = {
  type: "tab-based",
  tabs: [
    {
      id: "general",
      label: "Vehicle & policy",
      icon: "FileText",
      sections: [
        {
          id: "policy_details",
          title: "Policy",
          class: "col-span-12",
          fields: [
            {
              name: "cert_type",
              label: "Coverage type",
              type: "select",
              endpoint: "/v1/uw-certificate-types",
              mappingTemplate: "certificateTypeSearchTemplate",
              isSearchable: true,
              colSpan: "col-span-12 md:col-span-4",
              required: true,
              onChange: (opt, setValue, getValues) => {
                fetchTariffRates(setValue, getValues);
              },
            },
            {
              name: "bill_no",
              label: "Policy number",
              type: "bill_no",
              prefix: "RIPLC/KAK/MV/",
              module: "motor",
              colSpan: "col-span-12 md:col-span-4",
              required: (watch) => watch("status") === "Approved",
            },
            {
              name: "motor_cer_type",
              label: "Motor certificate",
              type: "select",
              endpoint: "/v1/motor-certificate-types",
              mappingTemplate: "motorCertificateTypeTemplate",
              isSearchable: true,
              colSpan: "col-span-12 md:col-span-4",
              required: true,
              valueKey: "description",
              labelKey: "description",
            },
            {
              name: "sdate",
              label: "Starts",
              type: "date",
              colSpan: "col-span-12 md:col-span-4",
              required: true,
            },
            {
              name: "edate",
              label: "Expires",
              type: "date",
              colSpan: "col-span-12 md:col-span-4",
              required: true,
            },
          ],
        },
        {
          id: "insured_usage_details",
          title: "Insured & Usage",
          class: "col-span-12",
          fields: [
            {
              name: "cl_name",
              label: "Insured",
              type: "select",
              endpoint: "/v1/uw-clients",
              mappingTemplate: "clientSearchTemplate",
              isSearchable: true,
              placeholder: "Search and select client...",
              colSpan: "col-span-12 md:col-span-4",
              required: true,
              autoFill: {
                clientcode: "raw.idno",
                cl_add: "raw.add1",
              },
            },
            {
              name: "motor_class_sub_type_id",
              label: "Vehicle class",
              type: "select",
              endpoint: "/v1/motor-class-sub-types",
              mappingTemplate: "motorClassSubTypeTemplate",
              isSearchable: true,
              valueKey: "id",
              labelKey: "name",
              colSpan: "col-span-12 md:col-span-4",
              required: true,
              onChange: (opt, setValue, getValues) => {
                const vehicleName = opt?.label || opt?.raw?.name || "";
                const usage = getValues
                  ? getValues("motor_vehicle_usage_id")
                  : "";
                const vLower = String(vehicleName).toLowerCase();
                const uLower = String(usage).toLowerCase();
                let autoCerType = "Private Vehicle";
                if (
                  vLower.includes("motorcycle") ||
                  vLower.includes("scooter")
                ) {
                  autoCerType = "Motorcycle";
                } else if (
                  vLower.includes("commercial") ||
                  vLower.includes("bus") ||
                  vLower.includes("truck") ||
                  vLower.includes("lorry") ||
                  vLower.includes("covered van") ||
                  vLower.includes("tanker") ||
                  vLower.includes("trailer") ||
                  vLower.includes("taxi") ||
                  vLower.includes("rent-a-car") ||
                  vLower.includes("cng") ||
                  vLower.includes("rickshaw") ||
                  uLower === "2" ||
                  uLower.includes("commercial")
                ) {
                  autoCerType = "Commercial Vehicle";
                }
                if (setValue) {
                  setValue("motor_cer_type", autoCerType);
                  setValue("class_sub_type", vehicleName);
                  const capType = resolveCapacityType(vehicleName, usage);
                  if (capType === "seat" || capType === "trailer_count") {
                    setValue("power", "");
                  }
                }
                fetchTariffRates(setValue, getValues);
              },
            },
            {
              name: "motor_vehicle_usage_id",
              label: "Usage",
              type: "select",
              endpoint: "/v1/motor-vehicle-usages",
              mappingTemplate: "motorVehicleUsageTemplate",
              isSearchable: true,
              valueKey: "id",
              labelKey: "name",
              colSpan: "col-span-12 md:col-span-4",
              required: true,
              onChange: (opt, setValue, getValues) => {
                const optVal = opt?.value ?? opt?.id ?? opt;
                const optStr = String(
                  opt?.label ?? opt?.name ?? optVal ?? "",
                ).toLowerCase();
                if (
                  optVal === 2 ||
                  optVal === "2" ||
                  optStr.includes("commercial")
                ) {
                  if (setValue) {
                    setValue("has_tax_exemption", false);
                    setValue("tax_exemption_doc", null);
                  }
                }
                fetchTariffRates(setValue, getValues);
              },
            },
          ],
        },
        {
          id: "vehicle_details",
          title: "Vehicle",
          class: "col-span-12",
          fields: [
            {
              name: "reg_mark",
              label: "Registration number",
              type: "text",
              placeholder: "e.g., DHAKA-METRO-...",
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "engno",
              label: "Engine number",
              type: "text",
              placeholder: "Enter engine number...",
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "chessisno",
              label: "Chassis number",
              type: "text",
              placeholder: "Enter chassis number...",
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "make",
              label: "Make",
              type: "text",
              placeholder: "e.g., TOYOTA",
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "model",
              label: "Model",
              type: "text",
              placeholder: "e.g., Corolla",
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "year",
              label: "Registration year",
              type: "text",
              placeholder: "e.g., 2020",
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "power",
              label: "Engine capacity",
              placeholder: (watch) => {
                const getVal = (f) =>
                  typeof watch === "function" ? watch(f) : watch?.[f];
                const vehicle =
                  getVal("class_sub_type") || getVal("motor_class_sub_type_id");
                const usage =
                  getVal("vehicle_usage") || getVal("motor_vehicle_usage_id");
                const capType = getVal("capacity_type");
                const resolved = resolveCapacityType(vehicle, usage, capType);
                return getVehicleCapacityConfig(resolved).placeholder;
              },
              type: "text",
              required: true,
              visibility: isPowerFieldVisible,
              colSpan: "col-span-12 md:col-span-4",
              onChange: (val, setValue, getValues) =>
                fetchTariffRates(setValue, getValues),
            },
            {
              name: "set_capacity",
              label: "Seats",
              type: "number",
              placeholder: "e.g., 4",
              required: true,
              colSpan: "col-span-12 md:col-span-4",
              onChange: (val, setValue, getValues) =>
                fetchTariffRates(setValue, getValues),
            },
          ],
        },
      ],
    },
    {
      id: "coverage",
      label: "Personnel & Risk Coverages",
      icon: "Shield",
      sections: [
        {
          id: "previous_insurance_details",
          title: "Previous Insurance",
          class: "col-span-12",
          fields: [
            {
              name: "previous_insurance_no",
              label: "Previous Policy Number",
              type: "text",
              placeholder: "Enter previous policy/cover note no...",
              colSpan: "col-span-12 md:col-span-4",
              onChange: triggerCalc,
            },
            {
              name: "claim_history_heading",
              label: "Claim History",
              type: "heading",
              colSpan: "col-span-12",
            },
            {
              name: "ncb_1st_year",
              label: "NCB 1st Year",
              type: "checkbox",
              colSpan: "col-span-12 md:col-span-2",
              onChange: triggerCalc,
            },
            {
              name: "ncb_2nd_year",
              label: "NCB 2nd Year",
              type: "checkbox",
              colSpan: "col-span-12 md:col-span-2",
              onChange: triggerCalc,
            },
            {
              name: "ncb_3rd_year",
              label: "NCB 3rd Year",
              type: "checkbox",
              colSpan: "col-span-12 md:col-span-2",
              onChange: triggerCalc,
            },
            {
              name: "claim_loading_1st_time",
              label: "Loading (1st Time)",
              type: "checkbox",
              colSpan: "col-span-12 md:col-span-2",
              onChange: triggerCalc,
            },
            {
              name: "claim_loading_2nd_time",
              label: "Loading (2nd Time)",
              type: "checkbox",
              colSpan: "col-span-12 md:col-span-2",
              onChange: triggerCalc,
            },
            {
              name: "claim_loading_3rd_time",
              label: "Loading (3rd Time)",
              type: "checkbox",
              colSpan: "col-span-12 sm:col-span-4 md:col-span-2",
              onChange: triggerCalc,
            },
          ],
        },
        {
          id: "personnel_details",
          title: "Personnel on board",
          class: "col-span-12",
          fields: [
            {
              name: "driver_qty",
              label: "Driver Quantity",
              type: "number",
              onChange: (val, setValue, getValues) => {
                if (setValue && getValues)
                  calculateMotorPremium(setValue, getValues);
                fetchTariffRates(setValue, getValues);
              },
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "driver_rate",
              label: "Driver Rate (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "driver_liability",
              label: "Driver Amount (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "passenger_qty",
              label: "Passenger Quantity",
              type: "number",
              onChange: (val, setValue, getValues) => {
                if (setValue && getValues)
                  calculateMotorPremium(setValue, getValues);
                fetchTariffRates(setValue, getValues);
              },
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "passenger_rate",
              label: "Passenger Rate (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "passenger_liability",
              label: "Passenger Amount (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "helper_qty",
              label: "Helper Quantity",
              type: "number",
              onChange: (val, setValue, getValues) => {
                if (setValue && getValues)
                  calculateMotorPremium(setValue, getValues);
                fetchTariffRates(setValue, getValues);
              },
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "helper_rate",
              label: "Helper Rate (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "helper_liability",
              label: "Helper Amount (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "conductor_qty",
              label: "Conductor Quantity",
              type: "number",
              onChange: (val, setValue, getValues) => {
                if (setValue && getValues)
                  calculateMotorPremium(setValue, getValues);
                fetchTariffRates(setValue, getValues);
              },
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "conductor_rate",
              label: "Conductor Rate (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "conductor_liability",
              label: "Conductor Amount (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "supervisor_qty",
              label: "Supervisor Quantity",
              type: "number",
              onChange: (val, setValue, getValues) => {
                if (setValue && getValues)
                  calculateMotorPremium(setValue, getValues);
                fetchTariffRates(setValue, getValues);
              },
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "supervisor_rate",
              label: "Supervisor Rate (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "supervisor_liability",
              label: "Supervisor Amount (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
          ],
        },
        {
          id: "special_perils",
          title: "Special Perils",
          class: "col-span-12",
          fields: [
            {
              name: "cycloned",
              label: "Flood & Cyclone",
              type: "checkbox",
              onChange: triggerCalc,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "riot",
              label: "Riot & Strike",
              type: "checkbox",
              onChange: triggerCalc,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "earthd",
              label: "Earthquake",
              type: "checkbox",
              onChange: triggerCalc,
              colSpan: "col-span-12 md:col-span-4",
            },
          ],
        },
        {
          id: "discounts",
          title: "Discounts",
          class: "col-span-12",
          fields: [
            {
              name: "has_tracker",
              label: "Tracking Device Installed",
              type: "checkbox",
              onChange: triggerCalc,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "has_technometer",
              label: "Techo Meter Installed",
              type: "checkbox",
              onChange: triggerCalc,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "has_tax_exemption",
              label: "VAT Exemption Certificate",
              type: "checkbox",
              visibility: isTaxExemptionVisible,
              onChange: triggerCalc,
              colSpan: "col-span-12 md:col-span-4",
            },
          ],
        },
      ],
    },
    {
      id: "pricing",
      label: "Premium & Financial Summary",
      icon: "Calculator",
      sections: [
        {
          id: "premium_calculator",
          title: "Premium Details & Breakdown",
          class: "col-span-12",
          fields: [
            {
              name: "insamt",
              label: "Insured Amount (Vehicle Value Tk.)",
              type: "number",
              onChange: triggerCalc,
              colSpan: "col-span-12 md:col-span-4",
              required: true,
            },
            {
              name: "own_dp_basic",
              label: "Own Damage Basic (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "act_liability",
              label: "Act Liability Amount (Tk.)",
              type: "number",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "totprem",
              label: "Annual Net Premium (Tk.)",
              type: "text",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "vat",
              label: "VAT Amount (15% Tk.)",
              type: "text",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
            {
              name: "total",
              label: "Gross Total Premium (Tk.)",
              type: "text",
              readOnly: true,
              colSpan: "col-span-12 md:col-span-4",
            },
          ],
        },
      ],
    },
    {
      id: "documents",
      label: "Documents",
      icon: "FileCheck",
      sections: [
        {
          id: "documents_management",
          title: "Attached Policy Documents",
          class: "col-span-12",
          customComponent: "DocumentSection",
          documentableType: "PremBill",
          addDocoment: false,
        },
      ],
    },
    {
      id: "confirmation",
      label: "Confirmation",
      icon: "MessageSquare",
      sections: [
        {
          id: "narration_group",
          title: "Final Confirmation & Underwriting Status",
          class: "col-span-12",
          fields: [
            {
              name: "status",
              label: "Underwriting Status",
              type: "select",
              type: "radio",
              options: [
                {
                  value: "Pending Underwriting",
                  label: "Pending",
                },
                { value: "Approved", label: "Approved" },
                { value: "Rejected", label: "Rejected" },
              ],
              defaultValue: "Pending Underwriting",
              colSpan: "col-span-12 md:col-span-6",
              required: true,
            },
          ],
        },
      ],
    },
  ],
};

export const formFieldsConfig =
  motorUnderwritingLayoutConfig.tabs[0].sections.flatMap(
    (section) => section.fields || [],
  );
