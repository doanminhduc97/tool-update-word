<template>
  <div class="editor">
    <PageLoader v-if="pageLoading" :title="'Đang tải ' + currentConfig.title + '...'" :error="pageError" @retry="loadData" />
    <template v-else>
      <div class="card common-card" style="margin-bottom: 24px; text-align: center;">
        <h2 style="font-size: 1.25rem; font-weight: 700; color: #0284c7;">{{ currentConfig.title }}</h2>
      </div>

    <!-- Cảnh báo file mẫu không tải được (không chặn các file còn lại) -->
    <div v-if="loadWarnings.length" class="card common-card doc-warning" role="alert" style="border: 1px solid #f59e0b; background: #fffbeb; color: #92400e; margin-bottom: 24px;">
      <strong>Một số file mẫu không tải được và sẽ được bỏ qua:</strong>
      <ul style="margin: 8px 0 0; padding-left: 20px;">
        <li v-for="(w, i) in loadWarnings" :key="'warn-' + i">{{ w }}</li>
      </ul>
    </div>

    <!-- KHỐI 1: THÔNG TIN CÔNG TY (Gom tất cả các biến liên quan đến công ty) -->
    <section v-show="companyPlaceholders.length" class="card common-card">
      <h3 class="title-form">Thông Tin Công Ty</h3>
      <form>
        <div v-for="ph in companyPlaceholders" :key="'comp-' + ph" class="form-group">
          <label :for="'comp-' + ph">{{ formatLabel(ph) }}</label>
          <PhongDkkdInput v-if="ph === 'Phòng ĐKKD Tỉnh/TP'" :input-id="'comp-' + ph" v-model="companyValues[ph]" />
          <GenderRadio v-else-if="isGenderField(ph)" :name="'comp-' + ph" v-model="companyValues[ph]" />
          <input v-else type="text" :id="'comp-' + ph" v-model="companyValues[ph]" required>
        </div>
      </form>
    </section>

    <!-- KHỐI 2: THÔNG TIN NGƯỜI ĐẠI DIỆN PL & CHỦ TỊCH -->
    <section v-show="repPlaceholders.length" class="card common-card">
      <h3 class="title-form">Thông Tin Người Đại Diện Pháp Luật &amp; Chủ Tịch</h3>
      <form>
        <div v-for="ph in repPlaceholders" :key="'rep-' + ph" class="form-group">
          <label :for="'rep-' + ph">{{ formatLabel(ph) }}</label>
          <GenderRadio v-if="isGenderField(ph)" :name="'rep-' + ph" v-model="repValues[ph]" />
          <input v-else type="text" :id="'rep-' + ph" v-model="repValues[ph]" required>
        </div>
      </form>
    </section>

    <!-- KHỐI 3: THÔNG TIN NGƯỜI ĐƯỢC ỦY QUYỀN (Autofill từ phiên đăng nhập) -->
    <section v-show="authorizedPersonPlaceholders.length" class="card common-card">
      <h3 class="title-form">Thông Tin Người Được Ủy Quyền</h3>
      <form>
        <div v-for="ph in authorizedPersonPlaceholders" :key="'auth-' + ph" class="form-group">
          <label :for="'auth-' + ph">{{ formatLabel(ph) }}</label>
          <GenderRadio v-if="isGenderField(ph)" :name="'auth-' + ph" v-model="authorizedPersonValues[ph]" />
          <input v-else type="text" :id="'auth-' + ph" v-model="authorizedPersonValues[ph]" required>
        </div>
      </form>
    </section>

    <!-- Các trường riêng khác (nếu có trường nào không thuộc 3 khối trên) -->
    <section v-for="(file, i) in otherFilesWithPlaceholders" :key="file.name" class="card file-card">
      <h3 class="title-form">Thông Tin File ({{ file.name }}.docx)</h3>
      <form>
        <div v-for="ph in file.otherPlaceholders" :key="'other-' + i + '-' + ph" class="form-group">
          <label :for="'other-' + i + '-' + ph">{{ formatLabel(ph) }}</label>
          <PhongDkkdInput v-if="ph === 'Phòng ĐKKD Tỉnh/TP'" :input-id="'other-' + i + '-' + ph" v-model="file.formValues[ph]" />
          <GenderRadio v-else-if="isGenderField(ph)" :name="'other-' + i + '-' + ph" v-model="file.formValues[ph]" />
          <input v-else type="text" :id="'other-' + i + '-' + ph" v-model="file.formValues[ph]" required>
        </div>
      </form>
    </section>

    <FileExportFormatSelector
      v-if="hasAnyForm"
      :files="exportFilesList"
      v-model="exportFormats"
    />

    <!-- Nhóm nút bấm -->
    <section v-if="hasAnyForm" class="btn-group">
      <button @click="resetAll()" class="btn-refesh">Làm Mới</button>
      <button :disabled="updating" @click="applyChanges()" class="btn-primary">
        {{ updating ? 'Đang Tạo File...' : 'Tạo File Mới' }}
      </button>
    </section>
    </template>
  </div>
</template>

<script>
const CLIENT_ID = "735739572072-i6e10mu5530gmqa21e1bt3iffperiit8.apps.googleusercontent.com";
const API_KEY = "AIzaSyA1_t274mJWSiJ--Fosg0bVxylPX1AV4Tw";
const SCOPES = "https://www.googleapis.com/auth/drive.readonly";
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { checkExportBalance, deductExportFee } from '@/services/wallet';
import FileExportFormatSelector from '@/components/FileExportFormatSelector.vue';
import { exportFilesWithFormats } from '@/services/fileExportService';
import { useAuth } from '@/stores/auth';
import { autofillLoginPlaceholders } from '@/lib/loginPlaceholders';
import { enforceTimesNewRoman } from '@/lib/fontHelper';
import { isGenderField } from '@/lib/genderHelper';
import {
  DRIVE_API_TIMEOUT_MS,
  fetchExportDocx,
  formatDocErrors,
  isOptionalDocFile,
  withTimeout,
} from '@/lib/docxDrive';

const CONFIGS = {
  '1tv': {
    title: 'Hồ Sơ Tạm Ngừng Kinh Doanh - Công Ty 1 Thành Viên',
    specificFile: {
      name: '2. Quyết định của CSH',
      link: 'https://docs.google.com/document/d/1xX6D06U9OB_GI2Hc3nePcJxefOQmgEVd/edit?usp=sharing&ouid=107831693588829116850&rtpof=true&sd=true',
    }
  },
  '2tv': {
    title: 'Hồ Sơ Tạm Ngừng Kinh Doanh - Công Ty 2 Thành Viên Trở Lên',
    specificFile: {
      name: '2. Quyết định của HĐTV',
      link: 'https://docs.google.com/document/d/10kd6o75B4KgF3E4noYt8xgtSMzkHkmR-/edit?usp=sharing&ouid=107831693588829116850&rtpof=true&sd=true',
    }
  },
  'cp': {
    title: 'Hồ Sơ Tạm Ngừng Kinh Doanh - Công Ty Cổ Phần',
    specificFile: {
      name: '2. Quyết định của HĐQT',
      link: 'https://docs.google.com/document/d/14eaVjA9TqhLhndJNZBsmz5TnnvLQb431/edit?usp=drive_link&ouid=107831693588829116850&rtpof=true&sd=true',
    }
  }
};

const COMMON_FILES = [
  {
    name: '1. Thông báo tạm ngừng kinh doanh',
    link: 'https://docs.google.com/document/d/1rD3DzjwJ5o5jlfwRThUcRXnKPMPgaNF0/edit?usp=sharing&ouid=107831693588829116850&rtpof=true&sd=true',
  },
  {
    name: '3. Giấy ủy quyền',
    link: 'https://docs.google.com/document/d/1EfdQ1yFqu_jEtMR8rZYrhP7cPuZDun_8/edit?usp=sharing&ouid=107831693588829116850&rtpof=true&sd=true',
  },
  {
    name: 'Hướng dẫn ký hồ sơ',
    link: 'https://docs.google.com/document/d/10-ZVb_8bVIZXt3KaOJOEj6HVTviwiKQW/edit?usp=sharing&ouid=107831693588829116850&rtpof=true&sd=true',
  }
];

export default {
  name: 'Home7',
  components: {
    FileExportFormatSelector,
  },
  props: {
    type: {
      type: String,
      default: '1tv'
    }
  },
  data() {
    return {
      files: [],
      exportFilesList: [],
      exportFormats: {},
      // 1. Khối thông tin công ty
      companyPlaceholders: [],
      companyValues: {},

      // 2. Khối thông tin người đại diện PL + Chủ tịch
      repPlaceholders: [],
      repValues: {},

      // 3. Khối thông tin người được ủy quyền (Login_*)
      authorizedPersonPlaceholders: [],
      authorizedPersonValues: {},

      updating: false,
      pageLoading: true,
      pageError: null,
      loadWarnings: [],
    };
  },

  computed: {
    currentConfig() {
      return CONFIGS[this.type] || CONFIGS['1tv'];
    },
    otherFilesWithPlaceholders() {
      return this.files
        .map(f => {
          const others = (f.placeholders || []).filter(ph => {
            return !this.isCompanyField(ph) && !this.isRepField(ph) && !this.isLoginField(ph);
          });
          return {
            ...f,
            otherPlaceholders: others,
          };
        })
        .filter(f => f.otherPlaceholders.length > 0);
    },
    hasAnyForm() {
      return this.companyPlaceholders.length > 0
        || this.repPlaceholders.length > 0
        || this.authorizedPersonPlaceholders.length > 0
        || this.otherFilesWithPlaceholders.length > 0;
    },
  },

  watch: {
    type: {
      immediate: true,
      async handler() {
        this.initFiles();
        if (window.gapi && gapi.client && gapi.client.drive) {
          await this.loadData();
        }
      }
    }
  },

  async mounted() {
    await this.loadData();
  },

  methods: {
    async loadData() {
      this.pageLoading = true;
      this.pageError = null;
      try {
        await this.initGapi();
        await this.initAuth();
        await this.getFile();
      } catch (err) {
        console.error(err);
        this.pageError = err?.message || 'Lỗi khi kết nối hoặc tải dữ liệu từ Google Drive';
      } finally {
        this.pageLoading = false;
      }
    },
    formatLabel(ph) {
      if (!ph) return '';
      let s = String(ph).trim();
      if (s.startsWith('Login_')) return s.slice(6).trim();
      if (s.startsWith('ct_')) {
        const raw = s.slice(3).trim();
        if (raw) {
          const capitalized = raw.charAt(0).toUpperCase() + raw.slice(1);
          return capitalized + ' (Công ty)';
        }
      }
      if (s.startsWith('CSH cũ_')) {
        const raw = s.slice(7).trim();
        if (raw) {
          const capitalized = raw.charAt(0).toUpperCase() + raw.slice(1);
          return capitalized + ' (CSH cũ)';
        }
      }
      if (s.toLowerCase() === 'họ tên csh cũ') {
        return 'Họ tên (CSH cũ)';
      }
      return s;
    },

    // Tự nhận diện biến thuộc Thông tin Công ty
    isCompanyField(ph) {
      if (!ph) return false;
      const s = String(ph).trim().toLowerCase();
      // Loại trừ các trường thuộc người đại diện / chủ tịch hay người ủy quyền
      if (s.includes('đại diện') || s.includes('đại điện') || s.includes('chủ tịch') || s.startsWith('login_')) {
        return false;
      }
      return (
        s.includes('công ty') ||
        s.includes('cty') ||
        s.includes('mã số thuế') ||
        s.includes('mst') ||
        s.includes('doanh nghiệp') ||
        s.includes('phòng đkkd') ||
        s.includes('cơ quan đăng ký')
      );
    },

    // Nhận diện biến thuộc Thông tin Người đại diện PL / Chủ tịch
    isRepField(ph) {
      if (!ph) return false;
      const s = String(ph).trim().toLowerCase();
      if (s.startsWith('login_')) return false;
      return s.includes('đại diện') || s.includes('đại điện') || s.includes('chủ tịch');
    },

    // Nhận diện biến thuộc Người được ủy quyền
    isLoginField(ph) {
      if (!ph) return false;
      return String(ph).startsWith('Login_');
    },

    initFiles() {
      const cfg = this.currentConfig;
      const rawList = [
        COMMON_FILES[0], // 1. Thông báo tạm ngừng kinh doanh
        cfg.specificFile, // 2. Quyết định
        COMMON_FILES[1], // 3. Giấy ủy quyền
        COMMON_FILES[2], // Hướng dẫn ký hồ sơ
      ];

      this.files = rawList.map(f => ({
        ...f,
        placeholders: [],
        allPlaceholders: [],
        formValues: {},
        available: true,
      }));

      this.loadWarnings = [];
      this.refreshExportFilesList();
      this.exportFormats = Object.fromEntries(this.files.map(f => [f.name, 'docx']));
    },

    refreshExportFilesList() {
      this.exportFilesList = this.files
        .filter(f => f.available !== false)
        .map(f => ({ name: f.name }));
    },

    /**
     * Xử lý danh sách file tải thất bại:
     * - File hướng dẫn (không có placeholder) được phép bỏ qua để không chặn cả trang.
     * - Các file mẫu chính bắt buộc phải tải được, nếu không sẽ báo lỗi rõ file nào.
     */
    handleFailedFiles(failedFiles) {
      this.loadWarnings = [];
      if (!failedFiles.length) return;

      const blocked = failedFiles.filter(f => !isOptionalDocFile(f.name));
      if (blocked.length) {
        throw new Error(`Không thể tải file mẫu: ${formatDocErrors(blocked)}`);
      }

      failedFiles.forEach(f => {
        console.error(`[Home7] Không tải được file "${f.name}":`, f.error);
      });
      this.loadWarnings = failedFiles.map(
        f => `"${f.name}": ${f.error?.message || f.error}`
      );
    },

    async initGapi() {
      await new Promise((resolve) => {
        gapi.load("client", resolve);
      });

      await gapi.client.init({
        apiKey: API_KEY,
        discoveryDocs: [
          "https://www.googleapis.com/discovery/v1/apis/drive/v3/rest",
        ],
      });
    },

    initAuth() {
      this.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: (resp) => {
          gapi.client.setToken({
            access_token: resp.access_token,
          });
        },
      });
    },

    async getFile() {
      try {
        // Tải song song nhưng không để 1 file lỗi làm sập toàn bộ trang
        const results = await Promise.allSettled(
          this.files.map(f => this.getPlaceholdersFromDoc(f.link))
        );

        const failedFiles = [];
        const arrays = results.map((r, i) => {
          if (r.status === 'fulfilled') {
            this.files[i].available = true;
            return r.value;
          }
          this.files[i].available = false;
          failedFiles.push({ name: this.files[i].name, error: r.reason });
          return [];
        });
        this.handleFailedFiles(failedFiles);
        this.refreshExportFilesList();

        this.files.forEach((f, i) => {
          f.allPlaceholders = arrays[i];
          f.placeholders = arrays[i];
          f.formValues = {};
          arrays[i].forEach(key => {
            f.formValues[key] = isGenderField(key) ? 'Nam' : '';
          });
        });

        // Thu thập toàn bộ placeholder trên cả 4 file để chia khối
        const allSet = new Set();
        arrays.forEach(arr => arr.forEach(k => {
          // Thống nhất 'Cơ quan đăng ký kinh doanh cấp tỉnh' và 'Phòng ĐKKD Tỉnh/TP' làm 1 biến duy nhất
          if (k.trim() === 'Cơ quan đăng ký kinh doanh cấp tỉnh') {
            allSet.add('Phòng ĐKKD Tỉnh/TP');
          } else {
            allSet.add(k);
          }
        }));
        const allPlaceholders = [...allSet];

        // 1. Khối Công ty
        const compList = allPlaceholders.filter(p => this.isCompanyField(p) && p !== 'Cơ quan đăng ký kinh doanh cấp tỉnh');
        const compOrder = [
          'tên công ty',
          'mã số thuế',
          'phòng đkkd tỉnh/tp',
          'số điện thoại cty',
          'email cty',
          'email công ty',
        ];
        compList.sort((a, b) => {
          const idxA = compOrder.indexOf(a.trim().toLowerCase());
          const idxB = compOrder.indexOf(b.trim().toLowerCase());
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return a.localeCompare(b);
        });
        this.companyPlaceholders = compList;
        this.companyValues = {};
        this.companyPlaceholders.forEach(k => {
          this.companyValues[k] = isGenderField(k) ? 'Nam' : '';
        });

        // 2. Khối Người đại diện PL + Chủ tịch
        const repList = allPlaceholders.filter(p => this.isRepField(p));
        const repOrder = [
          'họ tên chủ tịch',
          'họ tên đại diện',
          'giới tính đại diện',
          'sinh ngày đại diện',
          'số định danh cá nhân đại diện',
          'địa chỉ của đại điện',
        ];
        repList.sort((a, b) => {
          const idxA = repOrder.indexOf(a.trim().toLowerCase());
          const idxB = repOrder.indexOf(b.trim().toLowerCase());
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return a.localeCompare(b);
        });
        this.repPlaceholders = repList;
        this.repValues = {};
        this.repPlaceholders.forEach(k => {
          this.repValues[k] = isGenderField(k) ? 'Nam' : '';
        });

        // 3. Khối Người được ủy quyền (Login_*)
        const authList = allPlaceholders.filter(p => this.isLoginField(p));
        this.authorizedPersonPlaceholders = authList;
        this.authorizedPersonValues = {};
        this.authorizedPersonPlaceholders.forEach(k => {
          this.authorizedPersonValues[k] = isGenderField(k) ? 'Nam' : '';
        });

        // Prune: loại các key đã thuộc 3 khối ra khỏi formValues từng file (tránh trùng lặp / ghi đè)
        const blockKeys = new Set([
          ...this.companyPlaceholders,
          ...this.repPlaceholders,
          ...this.authorizedPersonPlaceholders,
          'Cơ quan đăng ký kinh doanh cấp tỉnh',
          'Phòng ĐKKD Tỉnh/TP'
        ]);
        this.files.forEach(f => {
          const kept = f.placeholders.filter(k => !blockKeys.has(k));
          const newFv = {};
          kept.forEach(k => { newFv[k] = f.formValues[k] ?? ''; });
          f.placeholders = kept;
          f.formValues = newFv;
        });

        // Tự động điền các placeholder có tiền tố "Login_" từ user hiện tại
        const currentUser = useAuth().state.user;
        if (currentUser) {
          autofillLoginPlaceholders(this.companyValues, currentUser);

          autofillLoginPlaceholders(this.repValues, currentUser);

          autofillLoginPlaceholders(this.authorizedPersonValues, currentUser);
          this.files.forEach(f => autofillLoginPlaceholders(f.formValues, currentUser));
        }
      } catch (error) {
        console.error("[Home7] Lỗi khi tải hoặc phân tích file:", error);
        this.pageError = error.message;
        throw error;
      }
    },

    async getPlaceholdersFromDoc(link) {
      const fileId = this.extractDocId(link);
      const buffer = await this.fetchDocxBuffer(fileId);

      const zip = new PizZip(buffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      const rawText = doc.getFullText();
      const matches = rawText.match(/\[\[\s*([^[\]]+?)\s*\]\]/g) || [];

      return [
        ...new Set(
          matches.map(m => m.replace(/\[\[|\]\]/g, "").trim())
        ),
      ];
    },

    analyzeArrays(arrays) {
      const countMap = new Map();

      arrays.forEach(arr => {
        [...new Set(arr)].forEach(item => {
          countMap.set(item, (countMap.get(item) || 0) + 1);
        });
      });

      const commonAtLeast2 = [...countMap]
        .filter(([_, count]) => count >= 2)
        .map(([item]) => item);

      const uniqueByArray = arrays.map(arr => {
        return [...new Set(arr)].filter(item => countMap.get(item) === 1);
      });

      return {
        commonAtLeast2,
        uniqueByArray
      };
    },

    resetAll() {
      Object.keys(this.companyValues).forEach(k => (this.companyValues[k] = isGenderField(k) ? 'Nam' : ''));
      Object.keys(this.repValues).forEach(k => (this.repValues[k] = isGenderField(k) ? 'Nam' : ''));
      Object.keys(this.authorizedPersonValues).forEach(k => (this.authorizedPersonValues[k] = isGenderField(k) ? 'Nam' : ''));
      this.files.forEach(f => {
        Object.keys(f.formValues).forEach(k => (f.formValues[k] = isGenderField(k) ? 'Nam' : ''));
      });

      const currentUser = useAuth().state.user;
      if (currentUser) {
        autofillLoginPlaceholders(this.companyValues, currentUser);

        autofillLoginPlaceholders(this.repValues, currentUser);

        autofillLoginPlaceholders(this.authorizedPersonValues, currentUser);
        this.files.forEach(f => autofillLoginPlaceholders(f.formValues, currentUser));
      }
    },

    async applyChanges() {
      const loading = document.getElementById("loading-overlay");
      if (loading) loading.style.display = "flex";
      this.updating = true;

      try {
        await checkExportBalance();
        // Tải từng file độc lập: 1 file lỗi không kéo theo các file khác
        const fetchResults = await Promise.allSettled(
          this.files.map(f => this.fetchDocxBuffer(this.extractDocId(f.link)))
        );

        const failedFiles = [];
        const okIndexes = [];
        fetchResults.forEach((r, i) => {
          if (r.status === 'fulfilled') {
            okIndexes.push(i);
          } else {
            failedFiles.push({ name: this.files[i].name, error: r.reason });
          }
        });

        const blocked = failedFiles.filter(f => !isOptionalDocFile(f.name));
        if (blocked.length) {
          throw new Error(`Không thể tải file mẫu: ${formatDocErrors(blocked)}`);
        }
        failedFiles.forEach(f => {
          console.error(`[Home7] Bỏ qua file không tải được "${f.name}":`, f.error);
        });
        if (!okIndexes.length) {
          throw new Error('Không có file hợp lệ để tạo hồ sơ');
        }

        // Aliases chuẩn hóa cho công ty, Phòng ĐKKD và người đại diện
        const phongDkkdVal = this.companyValues['Phòng ĐKKD Tỉnh/TP'] || this.companyValues['Cơ quan đăng ký kinh doanh cấp tỉnh'] || '';
        const companyAliases = {
          'TÊN CÔNG TY': this.companyValues['Tên công ty'] || this.companyValues['TÊN CÔNG TY'] || this.companyValues['tên công ty'] || '',
          'Tên công ty': this.companyValues['Tên công ty'] || this.companyValues['TÊN CÔNG TY'] || this.companyValues['tên công ty'] || '',
          'tên công ty': this.companyValues['Tên công ty'] || this.companyValues['TÊN CÔNG TY'] || this.companyValues['tên công ty'] || '',
          'Phòng ĐKKD Tỉnh/TP': phongDkkdVal,
          'Cơ quan đăng ký kinh doanh cấp tỉnh': phongDkkdVal,
          'mã số thuế': this.companyValues['mã số thuế'] || this.companyValues['Mã số thuế'] || '',
          'Mã số thuế': this.companyValues['mã số thuế'] || this.companyValues['Mã số thuế'] || '',
          'Số điện thoại cty': this.companyValues['Số điện thoại cty'] || this.companyValues['số điện thoại cty'] || '',
          'số điện thoại cty': this.companyValues['Số điện thoại cty'] || this.companyValues['số điện thoại cty'] || '',
          'email cty': this.companyValues['email cty'] || this.companyValues['email công ty'] || this.companyValues['Email cty'] || this.companyValues['Email công ty'] || '',
          'email công ty': this.companyValues['email công ty'] || this.companyValues['email cty'] || this.companyValues['Email công ty'] || this.companyValues['Email cty'] || '',
        };

        const repAliases = {
          'Họ tên đại diện': this.repValues['Họ tên đại diện'] || this.repValues['họ tên đại diện'] || '',
          'họ tên đại diện': this.repValues['Họ tên đại diện'] || this.repValues['họ tên đại diện'] || '',
          'Giới tính đại diện': this.repValues['Giới tính đại diện'] || this.repValues['giới tính đại diện'] || 'Nam',
          'giới tính đại diện': this.repValues['Giới tính đại diện'] || this.repValues['giới tính đại diện'] || 'Nam',
          'Sinh ngày đại diện': this.repValues['Sinh ngày đại diện'] || this.repValues['sinh ngày đại diện'] || '',
          'sinh ngày đại diện': this.repValues['Sinh ngày đại diện'] || this.repValues['sinh ngày đại diện'] || '',
          'Số định danh cá nhân đại diện': this.repValues['Số định danh cá nhân đại diện'] || this.repValues['số định danh cá nhân đại diện'] || '',
          'số định danh cá nhân đại diện': this.repValues['Số định danh cá nhân đại diện'] || this.repValues['số định danh cá nhân đại diện'] || '',
          'Địa chỉ của đại điện': this.repValues['Địa chỉ của đại điện'] || this.repValues['địa chỉ của đại điện'] || this.repValues['Địa chỉ của đại diện'] || this.repValues['địa chỉ của đại diện'] || '',
          'địa chỉ của đại điện': this.repValues['Địa chỉ của đại điện'] || this.repValues['địa chỉ của đại điện'] || this.repValues['Địa chỉ của đại diện'] || this.repValues['địa chỉ của đại diện'] || '',
        };

        const renderDataList = this.files.map((file) => {
          return {
            ...file.formValues,
            ...this.companyValues,
            ...companyAliases,
            ...this.repValues,
            ...repAliases,
            ...this.authorizedPersonValues,
          };
        });

        // Chỉ tạo và tải các file tải được; file lỗi (nếu là file hướng dẫn) được bỏ qua
        const fileArr = okIndexes.map(i => {
          const doc = this.createDoc(fetchResults[i].value);
          const blob = this.renderToBlob(doc, renderDataList[i]);
          return { name: this.files[i].name, data: blob };
        });

        await exportFilesWithFormats(
          fileArr,
          this.exportFormats,
          `Tạm ngừng doanh nghiệp (${this.type})`
        );

        if (failedFiles.length) {
          this.loadWarnings = failedFiles.map(
            f => `"${f.name}": ${f.error?.message || f.error}`
          );
          alert(
            `Đã tạo ${fileArr.length}/${this.files.length} file. ` +
            `Bỏ qua file không tải được: ${formatDocErrors(failedFiles)}`
          );
        }
      } catch (error) {
        alert("Lỗi khi tạo file: " + error.message);
      } finally {
        if (loading) loading.style.display = "none";
        this.updating = false;
      }
    },

    createDoc(buffer) {
      const zip = new PizZip(buffer);
      return new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        delimiters: {
          start: "[[",
          end: "]]",
        },
      });
    },

    renderToBlob(doc, data) {
      doc.render(data);
      enforceTimesNewRoman(doc.getZip());
      return doc.getZip().generate({
        type: "blob",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
    },

    isGenderField(ph) {
      return isGenderField(ph);
    },

    extractDocId(url) {
      const m = url.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
      return m ? m[1] : null;
    },

    async fetchDocBuffer(fileId) {
      const res = await gapi.client.drive.files.get(
        { fileId, alt: "media" },
        { responseType: "arraybuffer" }
      );
      return res.body;
    },

    isValidDocx(buffer) {
      try {
        const zip = new PizZip(buffer);
        return Boolean(zip.file("word/document.xml"));
      } catch (e) {
        return false;
      }
    },

    async fetchDocxBuffer(fileId) {
      if (!fileId) {
        throw new Error('Không xác định được ID file Google Drive');
      }
      try {
        const buf = await withTimeout(
          this.fetchDocBuffer(fileId),
          DRIVE_API_TIMEOUT_MS,
          `Google Drive API không phản hồi (${fileId})`
        );
        if (this.isValidDocx(buf)) {
          return buf;
        }
        console.warn(`[Home7] Dữ liệu Drive API không phải docx hợp lệ (${fileId}), thử fallback export`);
      } catch (e) {
        console.warn(`[Home7] fetch alt:media thất bại (${fileId}), thử fallback export docx:`, e?.message || e);
      }

      const buf = await fetchExportDocx(fileId);
      if (!this.isValidDocx(buf)) {
        throw new Error(`File tải về không phải docx hợp lệ (${fileId})`);
      }
      return buf;
    },
  },
};
</script>
