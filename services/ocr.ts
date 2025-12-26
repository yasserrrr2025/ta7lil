/**
 * ocrService.ts
 * خدمة استخراج البيانات المدرسية (الإصدار النهائي - الاحترافي)
 */

declare const Tesseract: any;
declare const pdfjsLib: any;
declare const XLSX: any;

// تهيئة مكتبة PDF.js
if (typeof window !== 'undefined' && (window as any).pdfjsLib) {
  (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

export const ocrService = {
  /**
   * الدالة الرئيسية: توجه الملف حسب نوعه (Excel, PDF, Image)
   */
  async extractText(file: File, onProgress?: (status: string, progress: number) => void): Promise<{text: string, method: 'fast' | 'ocr' | 'excel', data?: any}> {
    const fileExt = file.name.split('.').pop()?.toLowerCase();

    // 1. معالجة ملفات الإكسل (الأولوية القصوى)
    if (fileExt === 'xlsx' || fileExt === 'xls') {
      onProgress?.('جاري تحليل ملف الإكسل (الوضع الذكي)...', 30);
      const data = await this.processExcelFile(file);
      onProgress?.(`تم استخراج بيانات ${data.length} طالب بنجاح`, 100);
      return { text: '', method: 'excel', data };
    }

    // 2. معالجة ملفات PDF
    if (file.type === 'application/pdf') {
      onProgress?.('جاري تحليل ملف PDF...', 10);
      const directText = await this.extractDirectTextFromPDF(file);
      
      // إذا كان النص مقروءاً، نستخدمه
      if (!this.checkIfTextIsGarbage(directText) && directText.length > 100) {
        onProgress?.('تم الاستخراج النصي السريع!', 100);
        return { text: this.cleanText(directText), method: 'fast' };
      }
      
      // إذا كان صورة، نستخدم OCR
      onProgress?.('الملف عبارة عن صور، جاري استخدام OCR...', 20);
      const ocrText = await this.processPDFWithOCR(file, onProgress);
      return { text: ocrText, method: 'ocr' };
    } 
    
    // 3. معالجة الصور
    const ocrText = await this.processImageOnly(file, onProgress);
    return { text: ocrText, method: 'ocr' };
  },

  /**
   * 🧠 المحرك الذكي لمعالجة الإكسل
   * يطبق القواعد: F15 للفترة، I19 للصف، Y28 للفصل، والمسح العكسي للأسماء
   */
  async processExcelFile(file: File): Promise<any[]> {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    const results: any[] = [];

    workbook.SheetNames.forEach((sheetName: string) => {
      const worksheet = workbook.Sheets[sheetName];
      // تحويل الشيت إلى مصفوفة صفوف (Array of Arrays) للتحكم بالإحداثيات
      const rows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });
      
      if (rows.length < 5) return; // تخطي الشيتات الفارغة

      // ============================================================
      // 1. استخراج البيانات الثابتة (الإحداثيات)
      // ============================================================
      
      // --- الفترة: السطر 15 (Index 14) ---
      let period = "";
      if (rows[14]) {
        // الأولوية لـ F15 (Index 5)
        let val = rows[14][5] ? String(rows[14][5]) : "";
        // إذا فارغة، بحث في كامل السطر
        if (!val.trim()) val = rows[14].join(" ");
        
        if (val.includes("-")) period = val.split("-").pop()?.trim() || val;
        else if (val.includes("إشعار")) period = val.trim();
      }

      // --- الصف الدراسي: السطر 19 (Index 18) ---
      let gradeLevel = "";
      if (rows[18]) {
        // الأولوية لـ I19 (Index 8)
        let val = rows[18][8] ? String(rows[18][8]) : "";
        if (!val.trim()) {
             // بحث في كامل السطر عن كلمات مفتاحية
             const rowStr = rows[18].join(" ");
             const match = rowStr.match(/[\u0600-\u06FF\s]+(المتوسط|الابتدائي|الثانوي)/);
             gradeLevel = match ? match[0].trim() : rowStr.trim();
        } else {
            gradeLevel = val.trim();
        }
      }

      // --- الفصل: السطر 28 (Index 27) ---
      let classSection = "";
      if (rows[27]) {
        // الأولوية لـ Y28 (Index 24)
        if (rows[27][24]) {
            classSection = String(rows[27][24]).trim();
        } else {
            // بحث احتياطي في السطر
            const rowStr = rows[27].join(" ");
            const match = rowStr.match(/(?:Class|الفصل)\s*[:\-]?\s*(\d+)/i) || rowStr.match(/(\d+)/);
            if (match) classSection = match[1];
        }
      }

      // ============================================================
      // 2. الهوية والاسم (المنطق العكسي)
      // ============================================================
      let id = "غير موجود";
      let name = "غير موجود";

      // تحويل أول 40 سطر لنص للبحث عن الهوية
      const headerText = rows.slice(0, 40).map(r => r.join(" ")).join(" ");
      const idMatch = headerText.match(/\b\d{10}\b/); // أي 10 أرقام
      if (idMatch) id = idMatch[0];

      // البحث عن الاسم العربي (المسح من اليمين لليسار في سطر الاسم)
      for (let r = 0; r < Math.min(rows.length, 40); r++) {
        const row = rows[r];
        const rowStr = row.join(" ").toLowerCase();
        
        if (rowStr.includes("student's name") || rowStr.includes("اسم الطالب")) {
          // نبدأ من آخر خلية في اليمين ونعود للخلف
          for (let i = row.length - 1; i >= 0; i--) {
            let val = String(row[i] || "").trim();
            // شرط الاسم: حروف عربية، طول > 5، ليس كلمة إدارية
            if (val.length > 5 && /[\u0600-\u06FF]/.test(val)) {
              if (!val.includes("المملكة") && !val.includes("وزارة") && !val.includes("الإدارة")) {
                name = val.replace(/اسم الطالب|[:_]/g, "").trim();
                break; // وجدنا الاسم في أقصى اليمين، نتوقف
              }
            }
          }
          if (name !== "غير موجود") break;
        }
      }

      // ============================================================
      // 3. المواد والدرجات (المنطق العكسي للمواد)
      // ============================================================
      const subjects: any[] = [];
      const gradeKeywords = ["ممتاز", "جيد جداً", "جيد جدا", "جيد", "مقبول", "ضعيف"];

      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        // تنظيف الخلايا
        const cells = row.map(c => String(c || "").trim()).filter(c => c !== "");
        
        // هل السطر يحتوي على تقدير؟
        const grade = cells.find(c => gradeKeywords.includes(c));

        if (grade) {
          // الدرجة: أكبر رقم في السطر
          const numbers = cells.map(c => parseFloat(c)).filter(n => !isNaN(n) && n <= 100);
          const total = numbers.length > 0 ? Math.max(...numbers) : 0;
          
          let subjectName = "غير محدد";
          
          // اسم المادة: آخر خلية في السطر (المسح من اليمين لليسار)
          for (let i = row.length - 1; i >= 0; i--) {
            let val = String(row[i] || "").trim();
            
            // شروط المادة: عربية، ليست التقدير، ليست رقماً، ليست عنوان جدول
            if (val && val !== grade && isNaN(parseFloat(val)) && /[\u0600-\u06FF]/.test(val)) {
              if (!["المجموع", "التقدير", "المواد", "نهاية", "اختبارات", "الفترة", "الدرجة"].some(w => val.includes(w))) {
                subjectName = val;
                break; // وجدنا المادة في أقصى اليمين
              }
            }
          }

          if (subjectName !== "غير محدد") {
            subjects.push({ name: subjectName, gradeLabel: grade, total });
          }
        }
      }

      // إضافة الطالب للنتائج
      if (subjects.length > 0 || id !== "غير موجود") {
        results.push({
          id,
          name,
          period,
          gradeLevel,
          classSection,
          subjects,
          sourceSheet: sheetName
        });
      }
    });

    return results;
  },

  // ------------------------------------
  // دوال مساعدة لـ PDF و OCR (كما هي)
  // ------------------------------------
  checkIfTextIsGarbage(text: string): boolean {
    if (!text) return true;
    const replacementChars = (text.match(/\uFFFD|ï¿½/g) || []).length;
    if (replacementChars > 5) return true;
    const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
    if (text.length > 50 && arabicChars < 5) return true;
    return false;
  },

  cleanText(text: string): string {
    return text.replace(/ï¿½/g, '').replace(/[\uFFFD]/g, '').trim();
  },

  async extractDirectTextFromPDF(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await (window as any).pdfjsLib.getDocument(arrayBuffer).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      fullText += textContent.items.map((item: any) => item.str).join(' ') + "\n";
    }
    return fullText;
  },

  async processPDFWithOCR(file: File, onProgress?: (status: string, progress: number) => void): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await (window as any).pdfjsLib.getDocument(arrayBuffer).promise;
    let fullText = "";
    const worker = await Tesseract.createWorker('ara+eng', 1);
    for (let i = 1; i <= pdf.numPages; i++) {
      onProgress?.(`معالجة الصفحة ${i} من ${pdf.numPages}...`, Math.round((i / pdf.numPages) * 100));
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          await page.render({ canvasContext: ctx, viewport }).promise;
          const { data: { text } } = await worker.recognize(canvas.toDataURL('image/png'));
          fullText += text + "\n";
      }
    }
    await worker.terminate();
    return fullText;
  },

  async processImageOnly(file: File | string, onProgress?: (status: string, progress: number) => void): Promise<string> {
    const worker = await Tesseract.createWorker('ara+eng', 1);
    const { data: { text } } = await worker.recognize(file);
    await worker.terminate();
    return text;
  }
};