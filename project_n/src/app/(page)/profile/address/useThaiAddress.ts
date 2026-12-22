import { useState } from "react";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import {
  District,
  Province,
  SubDistrict,
  fetchDistricts,
  fetchProvinces,
  fetchSubDistricts,
} from "./thaiAddressApi";

type SelectedId = string | number | undefined;
type SelectChangeEvent = React.ChangeEvent<HTMLSelectElement>;
type AddressLocation = Pick<
  userAddressInterface,
  "province" | "district" | "subDistrict"
>;

interface UseThaiAddressOptions {
  /** Receives the address fields that change with each selection. */
  onAddressChange: (changes: Partial<userAddressInterface>) => void;
  /**
   * Whether picking a province/district also clears the names of the levels
   * below it, instead of keeping them until the user picks new ones.
   */
  clearDependentNames: boolean;
}

const getSelectedLabel = ({ target }: SelectChangeEvent) =>
  target.options[target.selectedIndex].text;

/** State of the dependent province > district > sub-district dropdowns. */
export function useThaiAddress({
  onAddressChange,
  clearDependentNames,
}: UseThaiAddressOptions) {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [subDistricts, setSubDistricts] = useState<SubDistrict[]>([]);
  const [selectedProvince, setSelectedProvince] = useState<SelectedId>();
  const [selectedDistrict, setSelectedDistrict] = useState<SelectedId>();
  const [selectedSubDistrict, setSelectedSubDistrict] = useState<SelectedId>();

  const loadProvinces = async () => {
    try {
      setProvinces(await fetchProvinces());
    } catch (error) {
      console.error("Error fetching provinces:", error);
    }
  };

  /** Loads every level and preselects the options matching a saved address. */
  const loadFromAddress = async (address: AddressLocation) => {
    try {
      const allProvinces = await fetchProvinces();
      setProvinces(allProvinces);
      const province = allProvinces.find((p) => p.name_th === address.province);
      if (!province) return;
      setSelectedProvince(province.id);

      const provinceDistricts = await fetchDistricts(province.id);
      setDistricts(provinceDistricts);
      const district = provinceDistricts.find(
        (d) => d.name_th === address.district
      );
      if (!district) return;
      setSelectedDistrict(district.id);

      const districtSubDistricts = await fetchSubDistricts(district.id);
      setSubDistricts(districtSubDistricts);
      const subDistrict = districtSubDistricts.find(
        (sd) => sd.name_th === address.subDistrict
      );
      if (subDistrict) setSelectedSubDistrict(subDistrict.id);
    } catch (error) {
      console.error("Error initializing location data:", error);
    }
  };

  const handleProvinceChange = async (event: SelectChangeEvent) => {
    const provinceId = event.target.value;
    setSelectedProvince(provinceId);
    setSelectedDistrict(undefined);
    setSelectedSubDistrict(undefined);
    setDistricts([]);
    setSubDistricts([]);
    onAddressChange({
      province: getSelectedLabel(event),
      ...(clearDependentNames && { district: "", subDistrict: "" }),
      postalCode: "",
    });

    try {
      setDistricts(await fetchDistricts(Number(provinceId)));
    } catch (error) {
      console.error("Error fetching districts:", error);
    }
  };

  const handleDistrictChange = async (event: SelectChangeEvent) => {
    const districtId = event.target.value;
    setSelectedDistrict(districtId);
    setSelectedSubDistrict(undefined);
    setSubDistricts([]);
    onAddressChange({
      district: getSelectedLabel(event),
      ...(clearDependentNames && { subDistrict: "" }),
      postalCode: "",
    });

    try {
      setSubDistricts(await fetchSubDistricts(Number(districtId)));
    } catch (error) {
      console.error("Error fetching sub-districts:", error);
    }
  };

  const handleSubDistrictChange = (event: SelectChangeEvent) => {
    const subDistrictId = event.target.value;
    const subDistrict = subDistricts.find(
      (item) => item.id === Number(subDistrictId)
    );
    onAddressChange({
      subDistrict: getSelectedLabel(event),
      postalCode: String(subDistrict?.zip_code),
    });
    setSelectedSubDistrict(subDistrictId);
  };

  const clearSelection = () => {
    setSelectedProvince(undefined);
    setSelectedDistrict(undefined);
    setSelectedSubDistrict(undefined);
  };

  return {
    provinces,
    districts,
    subDistricts,
    selectedProvince,
    selectedDistrict,
    selectedSubDistrict,
    loadProvinces,
    loadFromAddress,
    handleProvinceChange,
    handleDistrictChange,
    handleSubDistrictChange,
    clearSelection,
  };
}

export type ThaiAddressState = ReturnType<typeof useThaiAddress>;
