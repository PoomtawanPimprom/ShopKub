const THAI_PROVINCE_DATA_URL =
  "https://raw.githubusercontent.com/kongvut/thai-province-data/master";

export type Province = {
  id: number;
  name_th: string;
  name_en: string;
};

export type District = {
  id: number;
  province_id: number;
  name_th: string;
  name_en: string;
};

export type SubDistrict = {
  id: number;
  zip_code: number;
  name_th: string;
  name_en: string;
  amphure_id: number;
};

const fetchThaiData = async <T,>(fileName: string): Promise<T[]> => {
  const res = await fetch(`${THAI_PROVINCE_DATA_URL}/${fileName}`);
  return res.json();
};

export const fetchProvinces = () =>
  fetchThaiData<Province>("api_province.json");

export const fetchDistricts = async (provinceId: number) => {
  const districts = await fetchThaiData<District>("api_amphure.json");
  return districts.filter((item) => item.province_id === provinceId);
};

export const fetchSubDistricts = async (districtId: number) => {
  const subDistricts = await fetchThaiData<SubDistrict>("api_tambon.json");
  return subDistricts.filter((item) => item.amphure_id === districtId);
};
