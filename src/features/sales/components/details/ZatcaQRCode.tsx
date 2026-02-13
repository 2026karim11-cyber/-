import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { salesApi } from '../../api';
import { Loader2, AlertCircle } from 'lucide-react';

interface Props {
    invoiceId: string;
    size?: number;
}

const ZatcaQRCode: React.FC<Props> = ({ invoiceId, size = 120 }) => {
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const generateQR = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const { data: base64Tlv, error: rpcError } = await salesApi.getZatcaQR(invoiceId);

                if (rpcError) throw rpcError;
                if (!base64Tlv) throw new Error('Failed to generate QR TLV data');

                // Generate the QR Code image from the Base64 TLV string provided by server
                const dataUrl = await QRCode.toDataURL(base64Tlv, {
                    width: size,
                    margin: 1,
                    color: {
                        dark: '#000000',
                        light: '#ffffff',
                    },
                });

                setQrDataUrl(dataUrl);
            } catch (err: any) {
                console.error('QR Generation Error:', err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        if (invoiceId) {
            generateQR();
        }
    }, [invoiceId, size]);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center border border-dashed border-gray-200 dark:border-slate-800 rounded-lg p-4 bg-gray-50/50 dark:bg-slate-900/50" style={{ width: size, height: size }}>
                <Loader2 className="animate-spin text-blue-500 mb-1" size={20} />
                <span className="text-[8px] text-gray-400">جاري إنشاء رمز الاستجابة السريعة...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center border border-red-100 dark:border-red-900/30 rounded-lg p-2 bg-red-50 dark:bg-red-900/10 text-red-500" style={{ width: size, height: size }}>
                <AlertCircle size={16} className="mb-1" />
                <span className="text-[7px] text-center font-bold">فشل إنشاء رمز QR</span>
            </div>
        );
    }

    return (
        <div className="bg-white p-1 rounded-sm shadow-sm border border-gray-100 dark:border-slate-800">
            {qrDataUrl && (
                <img
                    src={qrDataUrl}
                    alt="ZATCA QR Code"
                    width={size}
                    height={size}
                    className="rendering-pixelated"
                />
            )}
        </div>
    );
};

export default ZatcaQRCode;
