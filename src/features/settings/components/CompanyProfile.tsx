
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save } from 'lucide-react';
import { useCompany, useCompanyMutation } from '../hooks';
import IdentitySection from './company/IdentitySection';
import ContactSection from './company/ContactSection';
import Button from '../../../ui/base/Button';

const CompanyProfile: React.FC = () => {
  const { data: company, isLoading } = useCompany();
  const { mutate: updateProfile, isPending } = useCompanyMutation();
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    if (company) reset(company);
  }, [company, reset]);

  const onSubmit = (data: any) => {
    // Only send fields that exist in DB
    const payload = {
      name: data.name,
      english_name: data.english_name,
      tax_number: data.tax_number,
      base_currency: data.base_currency
    };
    updateProfile(payload);
  };

  if (isLoading) return <div className="p-20 text-center animate-pulse">جاري جلب بيانات المنشأة...</div>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-3 md:p-4 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-black text-gray-800 dark:text-slate-100">بيانات الشركة</h2>
            <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest leading-none">إدارة الهوية القانونية والمالية للمنشأة</p>
          </div>
          <Button type="submit" variant="secondary" className="px-8 rounded-2xl shadow-lg" isLoading={isPending} leftIcon={<Save size={18} />}>
            حفظ التغييرات
          </Button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm p-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <IdentitySection register={register} />
            <ContactSection register={register} />
          </div>
        </div>
      </div>
    </form>
  );
};

export default CompanyProfile;
