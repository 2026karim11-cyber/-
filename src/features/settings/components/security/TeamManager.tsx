
import React, { useState } from 'react';
import { Users, Mail, Plus, Clock, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import Button from '../../../../ui/base/Button';
import Input from '../../../../ui/base/Input';
import { useForm } from 'react-hook-form';
import MicroListItem from '../../../../ui/common/MicroListItem';
import { useAuthStore } from '../../../auth/store';
import { authApi } from '../../../auth/api';
import { useFeedbackStore } from '../../../feedback/store';

const TeamManager: React.FC = () => {
  const { user } = useAuthStore();
  const { showToast } = useFeedbackStore();
  const { register, handleSubmit, reset } = useForm();
  const [isInviting, setIsInviting] = useState(false);

  // ملاحظة: في النسخة الحقيقية يجب جلب هذه القائمة من جدول invitations عبر API Hook
  const [invitations, setInvitations] = useState([
      { id: '1', email: 'accountant@company.com', role_name: 'accountant', status: 'pending', expires_at: '2023-12-30' }
  ]);

  const onSubmit = async (data: any) => {
      if (!user?.company_id) return;
      
      setIsInviting(true);
      try {
          // استدعاء دالة الدعوة الجديدة
          const { error } = await authApi.inviteUser(data.email, data.role, user.company_id);
          
          if (error) throw error;

          showToast('تم إرسال الدعوة بنجاح', 'success');
          // تحديث القائمة الوهمية للمعاينة
          setInvitations([...invitations, { 
              id: Date.now().toString(), 
              email: data.email, 
              role_name: data.role, 
              status: 'pending', 
              expires_at: 'قريباً' 
          }]);
          reset();
      } catch (err: any) {
          showToast(err.message || 'فشل إرسال الدعوة', 'error');
      } finally {
          setIsInviting(false);
      }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden animate-in fade-in duration-500">
      <div className="p-6 border-b dark:border-slate-800 flex justify-between items-center bg-gray-50/50 dark:bg-slate-950/50">
        <div className="flex items-center gap-3">
           <div className="p-2.5 bg-purple-600 text-white rounded-xl shadow-lg shadow-purple-500/20">
              <Users size={20} />
           </div>
           <div>
              <h3 className="text-sm font-black text-gray-800 dark:text-slate-100 uppercase tracking-tight">إدارة فريق العمل</h3>
              <p className="text-[10px] font-bold text-gray-400">إرسال الدعوات وتوزيع الأدوار</p>
           </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Invite Form */}
          <div className="lg:col-span-1 space-y-4">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">إرسال دعوة جديدة</h4>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                  <Input label="البريد الإلكتروني" icon={<Mail />} placeholder="user@example.com" {...register('email', { required: true })} dir="ltr" />
                  
                  <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-gray-400 uppercase px-1">الدور الوظيفي</label>
                      <select {...register('role')} className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-3 text-xs font-bold outline-none">
                          <option value="manager">مدير (Manager)</option>
                          <option value="accountant">محاسب (Accountant)</option>
                          <option value="sales">مبيعات (Sales)</option>
                          <option value="staff">موظف (Staff)</option>
                      </select>
                  </div>

                  <Button type="submit" isLoading={isInviting} className="w-full rounded-xl mt-2" leftIcon={<Plus size={14}/>}>
                      إرسال الدعوة
                  </Button>
              </form>
          </div>

          {/* Invitations List */}
          <div className="lg:col-span-2 space-y-4 border-t lg:border-t-0 lg:border-r dark:border-slate-800 pt-6 lg:pt-0 lg:pr-6">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">الدعوات المرسلة</h4>
              <div className="space-y-2">
                  {invitations.map(inv => (
                      <MicroListItem 
                        key={inv.id}
                        icon={inv.status === 'pending' ? Clock : (inv.status === 'accepted' ? CheckCircle : XCircle)}
                        iconColorClass={inv.status === 'pending' ? 'text-amber-500' : (inv.status === 'accepted' ? 'text-emerald-500' : 'text-rose-500')}
                        title={inv.email}
                        subtitle={`الدور: ${inv.role_name} | تاريخ الانتهاء: ${inv.expires_at}`}
                        tags={[
                            { label: inv.status === 'pending' ? 'بانتظار القبول' : 'مقبولة', color: inv.status === 'pending' ? 'amber' : 'emerald' }
                        ]}
                        actions={
                            inv.status === 'pending' && (
                                <button className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors">
                                    <Trash2 size={14} />
                                </button>
                            )
                        }
                      />
                  ))}
              </div>
          </div>
      </div>
    </div>
  );
};

export default TeamManager;
