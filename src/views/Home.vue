<template>
<div class="editor">
  <PageLoader v-if="pageLoading" title="Đang tải hồ sơ ĐKKD 1 thành viên..." :error="pageError" @retry="loadData" />
  <template v-else>
    <div class="card common-card" style="margin-bottom: 24px; text-align: center;">
      <h2 style="font-size: 1.25rem; font-weight: 700; color: #0284c7;">Hồ sơ đăng ký kinh doanh 1 thành viên</h2>
    </div>
  <section v-if="companyPlaceholders.length" class="card common-card">
    <h3 class="title-form">Thông Tin Công Ty</h3>
    <form>
      <div v-for="ph in companyPlaceholders" :key="'comp-' + ph" class="form-group">
        <label :for="'comp-' + ph">{{ formatLabel(ph, 'c1') }}</label>
        <PhongDkkdInput v-if="ph === 'Phòng ĐKKD Tỉnh/TP' || ph === 'Cơ quan đăng ký kinh doanh cấp tỉnh'" :input-id="'comp-' + ph" v-model="companyValues[ph]" />
        <GenderRadio v-else-if="isGenderField(ph)" :name="'comp-' + ph" v-model="companyValues[ph]" />
        <input v-else type="text" :id="'comp-' + ph" v-model="companyValues[ph]" required>
      </div>
    </form>
  </section>
  <section v-if="ownerPlaceholders.length" class="card common-card">
    <h3 class="title-form">Thông Tin Chủ Sở Hữu &amp; Đại Diện Pháp Luật</h3>
    <form>
      <div v-for="ph in ownerPlaceholders" :key="'owner-' + ph" class="form-group">
        <label :for="'owner-' + ph">{{ formatLabel(ph, 'c2') }}</label>
        <GenderRadio v-if="isGenderField(ph)" :name="'owner-' + ph" v-model="ownerValues[ph]" />
        <input v-else type="text" :id="'owner-' + ph" v-model="ownerValues[ph]" required>
      </div>
    </form>
  </section>
  <section v-if="placeholdersCommon.length" class="card">
    <h3 class="title-form">Ngành Nghề Kinh Doanh</h3>
    <div class="checkbox-grid">
      <div class="form-group1">
        <input type="checkbox" id="nnbbth" class="checkbox" v-model="nnbbth">
        <label class="checkbox-item" for="nnbbth">Ngành Nghề Buôn Bán Tổng Hợp</label>
      </div>
      <div class="form-group1">
        <input type="checkbox" class="checkbox" id="nnmm" v-model="nnmm">
        <label class="checkbox-item" for="nnmm">Ngành Nghề May Mặc</label>
      </div>
      <div class="form-group1">
        <input type="checkbox" class="checkbox" id="nnxd" v-model="nnxd">
        <label class="checkbox-item" for="nnxd">Ngành Nghề Xây Dựng</label>
      </div>
      <div class="form-group1">
        <input type="checkbox" class="checkbox" id="bbqa" v-model="bbqa">
        <label class="checkbox-item" for="bbqa">Buôn Bán Quần Áo</label>
      </div>
      <div class="form-group1">
        <input type="checkbox" class="checkbox" id="nnth" v-model="nnth">
        <label class="checkbox-item" for="nnth">Ngành Nghề Tổng Hợp</label>
      </div>
      <div class="form-group1">
        <input type="checkbox" class="checkbox" id="nncxcq" v-model="nncxcq">
        <label class="checkbox-item" for="nncxcq">Ngành Nghề Cây Xanh, Cảnh Quan</label>
      </div>
      <div class="form-group1">
        <input type="checkbox" class="checkbox" id="nngd" v-model="nngd">
        <label class="checkbox-item" for="nngd">Ngành Nghề Giáo Dục</label>
      </div>
    </div>
  </section>
  <section v-if="authorizedPersonPlaceholders.length" class="card common-card">
    <h3 class="title-form">Thông Tin Người Được Ủy Quyền</h3>
    <form>
      <div v-for="ph in authorizedPersonPlaceholders" :key="'auth-' + ph" class="form-group">
        <label :for="'auth-' + ph">{{ formatLabel(ph, 'c1') }}</label>
        <GenderRadio v-if="isGenderField(ph)" :name="'auth-' + ph" v-model="authorizedPersonValues[ph]" />
        <input v-else type="text" :id="'auth-' + ph" v-model="authorizedPersonValues[ph]" required>
      </div>
    </form>
  </section>
  <section v-for="(file, i) in otherFilesWithPlaceholders" :key="file.name" class="card file-card">
    <h3 class="title-form">Thông Tin File ({{ file.name }})</h3>
    <form>
      <div v-for="ph in file.otherPlaceholders" :key="'other-' + i + '-' + ph" class="form-group">
        <label :for="'other-' + i + '-' + ph">{{ formatLabel(ph, file.type) }}</label>
        <PhongDkkdInput v-if="ph === 'Phòng ĐKKD Tỉnh/TP' || ph === 'Cơ quan đăng ký kinh doanh cấp tỉnh'" :input-id="'other-' + i + '-' + ph" v-model="file.formValues[ph]" />
        <GenderRadio v-else-if="isGenderField(ph)" :name="'other-' + i + '-' + ph" v-model="file.formValues[ph]" />
        <input v-else type="text" :id="'other-' + i + '-' + ph" v-model="file.formValues[ph]" required>
      </div>
    </form>
  </section>
  <FileExportFormatSelector
    v-if="placeholdersCommon.length"
    :files="exportFilesList"
    v-model="exportFormats"
  />
  <section v-if="placeholdersCommon.length" class="btn-group">
    <button @click="resetAll()" class="btn-refesh">Làm Mới</button>
    <button :disabled="updating" @click="applyChanges()" class="btn-primary">{{ updating ? 'Đang Tạo File...' : 'Tạo File Mới' }}</button>
  </section>
  </template>
</div>
</template>
<script>
const CLIENT_ID = "735739572072-i6e10mu5530gmqa21e1bt3iffperiit8.apps.googleusercontent.com";
const API_KEY = "AIzaSyA1_t274mJWSiJ--Fosg0bVxylPX1AV4Tw";
const SCOPES = "https://www.googleapis.com/auth/drive.readonly";
import PizZip from 'pizzip';
import Docxtemplater from  'docxtemplater';
import buonBanTongHop from '@/data/buonBanTongHop.json'
import buonBanQuanAo from '@/data/buonBanQuanAo.json'
import cayXanhCanhQuan from '@/data/cayXanhCanhQuan.json'
import giaoDuc from '@/data/giaoDuc.json'
import mayMac from '@/data/mayMac.json'
import nganhNgheTongHop from '@/data/nganhNgheTongHop.json'
import xayDung from '@/data/xayDung'
import { checkExportBalance, deductExportFee } from '@/services/wallet'
import FileExportFormatSelector from '@/components/FileExportFormatSelector.vue'
import { exportFilesWithFormats } from '@/services/fileExportService'
import { useAuth } from '@/stores/auth'
import { autofillLoginPlaceholders } from '@/lib/loginPlaceholders'
import { enforceTimesNewRoman } from '@/lib/fontHelper'
import { isGenderField } from '@/lib/genderHelper'
export default {
  // Đăng kí kinh doanh 1 thành viên
  components: {
    FileExportFormatSelector,
  },
  data() {
    return {
      fileId: "",
      fileContent: "",
      docLink: 'https://docs.google.com/document/d/1dwA-IX7KrQ9bYa8rasDngsvVQseYEsZq/edit?usp=drive_link&ouid=107831693588829116850&rtpof=true&sd=true',
      link1: 'https://docs.google.com/document/d/1ZeslPYMNwXKrThmUovvDFg4LfjNAlLhL/edit?usp=drive_link&ouid=107831693588829116850&rtpof=true&sd=true',
      link2: 'https://docs.google.com/document/d/1YzqneGER0Ka24MNSZPUw1-ZXCc_NHdSS/edit?usp=drive_link&ouid=107831693588829116850&rtpof=true&sd=true',
      link3: 'https://docs.google.com/document/d/1l8UnC6ANaxXUDi2hq0swL6Ce3eRxJz1k/edit?usp=sharing&ouid=107831693588829116850&rtpof=true&sd=true',
      updating: false,
      previewHtml: '',
      downloadUrl: '',
      exportFilesList: [
        { name: 'Điều lệ' },
        { name: 'GĐN đăng ký doanh nghiệp' },
        { name: 'Giấy ủy quyền' },
        { name: 'DANH SÁCH CHỦ SỞ HỮU HƯỞNG LỢI CỦA DOANH NGHIỆP' },
      ],
      exportFormats: {
        'Điều lệ': 'docx',
        'GĐN đăng ký doanh nghiệp': 'docx',
        'Giấy ủy quyền': 'docx',
        'DANH SÁCH CHỦ SỞ HỮU HƯỞNG LỢI CỦA DOANH NGHIỆP': 'docx',
      },
      placeholders: [],
      placeholders2: [],
      placeholders3: [],
      placeholders4: [],
      placeholdersCommon: [],
      companyPlaceholders: [],
      companyValues: {},
      ownerPlaceholders: [],
      ownerValues: {},
      authorizedPersonPlaceholders: [],
      authorizedPersonValues: {},
      formValues: {},
      formValues2: {},
      formValues3: {},
      formValues4: {},
      formValuesCommon: {},
      uniq: [],
      uniq2: [],
      uniq3: [],
      uniq4: [],
      nngd: false,
      nncxcq: false,
      nnth: false,
      bbqa: false,
      nnxd: false,
      nnmm: false,
      nnbbth: false,
      pageLoading: true,
      pageError: null,
    };
  },

  async mounted() {
    await this.loadData();
  },
  computed: {
    otherFilesWithPlaceholders() {
      const files = [
        { name: 'Điều lệ.docx', type: 'f0', placeholders: this.placeholders, formValues: this.formValues },
        { name: 'GĐN đăng ký doanh nghiệp.docx', type: 'f1', placeholders: this.placeholders2, formValues: this.formValues2 },
        { name: 'Giấy ủy quyền.docx', type: 'f2', placeholders: this.placeholders3, formValues: this.formValues3 },
        { name: 'DANH SÁCH CHỦ SỞ HỮU HƯỞNG LỢI CỦA DOANH NGHIỆP.docx', type: 'f3', placeholders: this.placeholders4, formValues: this.formValues4 },
      ];
      return files
        .map(f => ({
          ...f,
          otherPlaceholders: (f.placeholders || []).filter(ph =>
            !this.isCompanyField(ph) &&
            !this.isOwnerField(ph) &&
            !this.isLoginField(ph) &&
            !this.isExcludedField(ph)
          ),
        }))
        .filter(f => f.otherPlaceholders.length > 0);
    },
  },
  methods: {
    sortCompanyPlaceholders(list) {
      const getPriority = (ph) => {
        const s = String(ph).trim().toLowerCase();
        if (s.includes('tên công ty')) return 1;
        if (s.includes('tên tiếng anh')) return 2;
        if (s.includes('tên viết tắt')) return 3;
        if (s.includes('mã số thuế') || s.includes('mst')) return 4;
        if (s.includes('email')) return 5;
        if (s.includes('điện thoại') || s.includes('sdt') || s.includes('sđt')) return 6;
        if (s.includes('số nhà')) return 7;
        if (s.includes('phường') || s.includes('xã')) return 8;
        if (s.includes('quận') || s.includes('huyện')) return 9;
        if (s.includes('tỉnh') && !s.includes('phòng đkkd') && !s.includes('cơ quan')) return 10;
        if (s.includes('địa chỉ')) return 11;
        if (s.includes('phòng đkkd') || s.includes('cơ quan đăng ký')) return 12;
        if (s.includes('vốn điều lệ') && s.includes('số')) return 13;
        if (s.includes('vốn điều lệ') && s.includes('chữ')) return 14;
        if (s.includes('vốn điều lệ')) return 15;
        return 20;
      };
      return [...list].sort((a, b) => getPriority(a) - getPriority(b));
    },
    isExcludedField(ph) {
      if (!ph) return true;
      const t = String(ph).trim();
      return ['#d', 'id', 'name', 'code', '/d', 'TÊN CÔNG TY'].includes(t);
    },
    isCompanyField(ph) {
      if (!ph) return false;
      const s = String(ph).trim().toLowerCase();
      if (s.includes('đại diện') || s.includes('đại điện') || s.includes('chủ tịch') || s.includes('csh') || s.includes('chs_') || s.includes('chủ sở hữu') || s.startsWith('login_')) {
        return false;
      }
      if (this.isExcludedField(ph)) return false;
      return (
        s.startsWith('ct_') ||
        s.includes('công ty') ||
        s.includes('cty') ||
        s.includes('mã số thuế') ||
        s.includes('mst') ||
        s.includes('doanh nghiệp') ||
        s.includes('phòng đkkd') ||
        s.includes('cơ quan đăng ký') ||
        s.includes('vốn điều lệ') ||
        s.includes('điện thoại') ||
        s.includes('email')
      );
    },
    isOwnerField(ph) {
      if (!ph) return false;
      const s = String(ph).trim().toLowerCase();
      if (s.startsWith('login_') || this.isExcludedField(ph)) return false;
      return s.includes('csh') || s.includes('chs_') || s.includes('chủ sở hữu') || s.includes('đại diện') || s.includes('đại điện') || s.includes('chủ tịch');
    },
    isLoginField(ph) {
      if (!ph) return false;
      return String(ph).startsWith('Login_');
    },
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

    formatLabel(ph) {
      if (!ph) return ''
      let s = String(ph).trim().replace(/^\d+\.\s*/, '')
      if (s.startsWith('Login_')) {
        return s.slice(6).trim()
      }
      if (s.startsWith('ct_ct ')) {
        const raw = s.slice(6).trim()
        if (raw) {
          if (raw.toLowerCase() === 'tỉnh') return 'Tỉnh/TP (Công ty)'
          return raw.charAt(0).toUpperCase() + raw.slice(1) + ' (Công ty)'
        }
      }
      if (s.startsWith('ct_')) {
        const raw = s.slice(3).trim()
        if (raw) {
          if (raw.toLowerCase() === 'tỉnh') return 'Tỉnh/TP (Công ty)'
          return raw.charAt(0).toUpperCase() + raw.slice(1) + ' (Công ty)'
        }
      }
      if (/\bcsh\b|\bchs\b|csh_|chs_/i.test(s) && !s.toLowerCase().includes('csh cũ')) {
        const raw = s.replace(/(csh_|chs_|\bcsh\b|\bchs\b)/gi, '').replace(/\s+/g, ' ').trim()
        if (raw) {
          return raw.charAt(0).toUpperCase() + raw.slice(1) + ' (Chủ sở hữu)'
        }
      }
      if (s.startsWith('ddpl_')) {
        const raw = s.slice(5).trim()
        if (raw) {
          return raw.charAt(0).toUpperCase() + raw.slice(1) + ' (Đại diện PL)'
        }
      }
      if (s.startsWith('CSH cũ_')) {
        const raw = s.slice(7).trim()
        if (raw) {
          return raw.charAt(0).toUpperCase() + raw.slice(1) + ' (CSH cũ)'
        }
      }
      if (s.toLowerCase() === 'họ tên csh cũ') {
        return 'Họ tên (CSH cũ)'
      }
      return s
    },

    // login() {
    //   this.tokenClient.requestAccessToken();
    // },
    async getFile() {
      try {
      if (!this.docLink) return alert('Vui Lòng Nhập Link!');
      if (this.docLink) {
        this.fileId = this.extractDocId(this.docLink);
      }

        const [uniq, uniq2, uniq3, uniq4] = await Promise.all([
          this.getPlaceholdersFromDoc(this.docLink),
          this.getPlaceholdersFromDoc(this.link1),
          this.getPlaceholdersFromDoc(this.link2),
          this.getPlaceholdersFromDoc(this.link3),
        ]);
        
        const {commonAtLeast2, uniqueByArray} = this.analyzeArrays([uniq, uniq2, uniq3, uniq4]);
        this.uniq = uniq;
        this.uniq2 = uniq2;
        this.uniq3 = uniq3;
        this.uniq4 = uniq4;
        
        commonAtLeast2.forEach(key => (this.formValuesCommon[key] = ''));
        uniqueByArray[0].forEach(key => (this.formValues[key] = ''));
        uniqueByArray[1].forEach(key => (this.formValues2[key] = ''));
        uniqueByArray[2].forEach(key => (this.formValues3[key] = ''));
        uniqueByArray[3].forEach(key => (this.formValues4[key] = ''));
        this.placeholders = uniqueByArray[0];
        
        
        this.placeholders2 = uniqueByArray[1];
        this.placeholders3 = uniqueByArray[2];
        this.placeholders4 = uniqueByArray[3];
        this.placeholdersCommon = commonAtLeast2;
        
        // object table word
        const removeList = ["#d", "id", "name", "code", "/d"];
        const result = this.placeholdersCommon.filter(item => !removeList.includes(item))
        this.placeholdersCommon = result;

        // Loại bỏ 'TÊN CÔNG TY' khỏi placeholders3 (Giấy ủy quyền) vì đã có 'ct_ct TÊN CÔNG TY' ở Thông Tin Chung
        this.placeholders3 = this.placeholders3.filter(item => item !== 'TÊN CÔNG TY');

        this.placeholdersCommon = this.sortCustom(this.placeholdersCommon).reverse();
        const fromIndex = this.placeholdersCommon.indexOf("ct_ct Tỉnh");
        const phuongIndex = this.placeholdersCommon.indexOf("ct_ct Phường");

        if (fromIndex !== -1 && phuongIndex !== -1) {
            // Xóa item trước
            const [item] = this.placeholdersCommon.splice(fromIndex, 1);

            // Nếu item nằm sau vị trí cần chèn thì index bị giảm 1
            const newIndex = fromIndex > phuongIndex
                ? phuongIndex + 1
                : phuongIndex;

            // Chèn lại đúng vị trí
            this.placeholdersCommon.splice(newIndex, 0, item);
        }

        // Tự động điền các placeholder có tiền tố "Login_" từ user hiện tại
        const currentUser = useAuth().state.user;
        const allPlaceholders = [...new Set([...uniq, ...uniq2, ...uniq3, ...uniq4])]
          .filter(p => !this.isExcludedField(p));

        this.companyPlaceholders = this.sortCompanyPlaceholders(allPlaceholders.filter(p => this.isCompanyField(p)));
        this.companyValues = {};
        this.companyPlaceholders.forEach(k => {
          this.companyValues[k] = isGenderField(k) ? 'Nam' : '';
        });

        this.ownerPlaceholders = allPlaceholders.filter(p => this.isOwnerField(p));
        this.ownerValues = {};
        this.ownerPlaceholders.forEach(k => {
          this.ownerValues[k] = isGenderField(k) ? 'Nam' : '';
        });

        this.authorizedPersonPlaceholders = allPlaceholders.filter(p => this.isLoginField(p));
        this.authorizedPersonValues = {};
        this.authorizedPersonPlaceholders.forEach(k => {
          this.authorizedPersonValues[k] = isGenderField(k) ? 'Nam' : '';
        });

        if (currentUser) {
          autofillLoginPlaceholders(this.companyValues, currentUser);
          autofillLoginPlaceholders(this.ownerValues, currentUser);
          autofillLoginPlaceholders(this.authorizedPersonValues, currentUser);
          autofillLoginPlaceholders(this.formValuesCommon, currentUser);
          autofillLoginPlaceholders(this.formValues, currentUser);
          autofillLoginPlaceholders(this.formValues2, currentUser);
          autofillLoginPlaceholders(this.formValues3, currentUser);
          autofillLoginPlaceholders(this.formValues4, currentUser);
        }

      } catch (error) {
        console.error("Lỗi khi tải hoặc phân tích file:", error);
        this.pageError = error.message;
        throw error;
      }
    },
    async getPlaceholdersFromDoc(link) {
      const fileId = this.extractDocId(link);

      const res = await gapi.client.drive.files.get(
        {
          fileId,
          alt: "media",
        },
        {
          responseType: "arraybuffer",
        }
      );

      const buffer = res.body;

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

      // Đếm số mảng chứa mỗi phần tử
      arrays.forEach(arr => {
        [...new Set(arr)].forEach(item => {
          countMap.set(item, (countMap.get(item) || 0) + 1);
        });
      });

      // 1. Xuất hiện từ 2 mảng trở lên
      const commonAtLeast2 = [...countMap]
        .filter(([_, count]) => count >= 2)
        .map(([item]) => item);

      // 2. Phần tử riêng từng mảng (chỉ xuất hiện 1 lần)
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
      Object.keys(this.ownerValues).forEach(k => (this.ownerValues[k] = isGenderField(k) ? 'Nam' : ''));
      Object.keys(this.authorizedPersonValues).forEach(k => (this.authorizedPersonValues[k] = isGenderField(k) ? 'Nam' : ''));
      Object.keys(this.formValues).forEach(k => this.formValues[k]='');
      Object.keys(this.formValues2).forEach(k => this.formValues2[k]='');
      Object.keys(this.formValues3).forEach(k => this.formValues3[k]='');
      Object.keys(this.formValues4).forEach(k => this.formValues4[k]='');
      Object.keys(this.formValuesCommon).forEach(k => this.formValuesCommon[k]='');
      const currentUser = useAuth().state.user;
      if (currentUser) {
        autofillLoginPlaceholders(this.companyValues, currentUser);
        autofillLoginPlaceholders(this.ownerValues, currentUser);
        autofillLoginPlaceholders(this.authorizedPersonValues, currentUser);
      }
      this.nngd = false;
      this.nncxcq = false;
      this.nnth = false;
      this.bbqa = false;
      this.nnxd = false;
      this.nnmm = false;
      this.nnbbth = false;
    },
    // APPLY CHANGES
    async applyChanges() {
      const loading = document.getElementById("loading-overlay");
      loading.style.display = "flex";
      const mergedBlockValues = {
        ...this.companyValues,
        ...this.ownerValues,
        ...this.authorizedPersonValues,
      };
      for (const key in mergedBlockValues) {
        if (this.uniq.indexOf(key) !== -1) {
          this.formValues[key] = mergedBlockValues[key];
        }
        if (this.uniq2.indexOf(key) !== -1) {
          this.formValues2[key] = mergedBlockValues[key];
        }
        if (this.uniq3.indexOf(key) !== -1) {
          this.formValues3[key] = mergedBlockValues[key];
        }
        if (this.uniq4.indexOf(key) !== -1) {
          this.formValues4[key] = mergedBlockValues[key];
        }
      }
      for (const key in this.formValuesCommon) {
        if (this.uniq.indexOf(key) !== -1) {
          this.formValues[key] = this.formValuesCommon[key];
        }
        if (this.uniq2.indexOf(key) !== -1) {
          this.formValues2[key] = this.formValuesCommon[key];
        }
        if (this.uniq3.indexOf(key) !== -1) {
          this.formValues3[key] = this.formValuesCommon[key];
        }
        if (this.uniq4.indexOf(key) !== -1) {
          this.formValues4[key] = this.formValuesCommon[key];
        }
      }

      // Tự động gán Tên Công Ty, Email, SĐT từ Thông Tin Chung vào Giấy ủy quyền (phòng trường hợp khác tên biến)
      if (this.companyValues['ct_ct TÊN CÔNG TY']) {
        this.formValues3['TÊN CÔNG TY'] = this.companyValues['ct_ct TÊN CÔNG TY'];
      } else if (this.formValuesCommon['ct_ct TÊN CÔNG TY']) {
        this.formValues3['TÊN CÔNG TY'] = this.formValuesCommon['ct_ct TÊN CÔNG TY'];
      }
      if (!this.formValues3['email công ty'] && (this.companyValues['Email (Công ty)'] || this.companyValues['ct_ct Email'])) {
        this.formValues3['email công ty'] = this.companyValues['Email (Công ty)'] || this.companyValues['ct_ct Email'];
      }
      if (!this.formValues3['ct_ct Email'] && (this.companyValues['Email (Công ty)'] || this.companyValues['email công ty'])) {
        this.formValues3['ct_ct Email'] = this.companyValues['Email (Công ty)'] || this.companyValues['email công ty'];
      }
      if (!this.formValues3['Số điện thoại cty'] && (this.companyValues['Số điện thoại (Công ty)'] || this.companyValues['ct_ct Điện thoại'])) {
        this.formValues3['Số điện thoại cty'] = this.companyValues['Số điện thoại (Công ty)'] || this.companyValues['ct_ct Điện thoại'];
      }
      if (!this.formValues3['ct_ct Điện thoại'] && (this.companyValues['Số điện thoại (Công ty)'] || this.companyValues['Số điện thoại cty'])) {
        this.formValues3['ct_ct Điện thoại'] = this.companyValues['Số điện thoại (Công ty)'] || this.companyValues['Số điện thoại cty'];
      }

      // Đồng bộ bổ sung cho cả 4 file nếu key có sai khác nhẹ (khoảng trắng / hoa thường / tiền tố ct_ vs ct_ct)
      const normKey = (k) => String(k || '').trim().toLowerCase().replace(/^ct_ct\s+/, 'ct_');
      const normMap = new Map();
      Object.entries(mergedBlockValues).forEach(([k, v]) => {
        if (v !== undefined && v !== '') normMap.set(normKey(k), v);
      });
      [
        [this.uniq, this.formValues],
        [this.uniq2, this.formValues2],
        [this.uniq3, this.formValues3],
        [this.uniq4, this.formValues4],
      ].forEach(([keys, target]) => {
        (keys || []).forEach((k) => {
          if (!target[k] && normMap.has(normKey(k))) {
            target[k] = normMap.get(normKey(k));
          }
        });
      });
      // if (!this.placeholders.length) return;
      this.updating = true;
      try {
        await checkExportBalance();
        // Lấy lại file gốc (đảm bảo không dùng file đã bị thay đổi)
        // extract fileId
        const ids = [
          this.fileId,
          this.extractDocId(this.link1),
          this.extractDocId(this.link2),
          this.extractDocId(this.link3),
        ];

        // fetch song song
        const [buffer, buffer2, buffer3, buffer4] = await Promise.all(
          ids.map(id => this.fetchDocBuffer(id))
        );
        // tạo doc
        const docs = [
          this.createDoc(buffer),
          this.createDoc(buffer2),
          this.createDoc(buffer3),
          this.createDoc(buffer4),
        ];
        // filter ngành nghề
        const mapping = [
          { condition: this.nnbbth, data: buonBanTongHop },
          { condition: this.nnmm, data: mayMac },
          { condition: this.nnxd, data: xayDung },
          { condition: this.bbqa, data: buonBanQuanAo },
          { condition: this.nnth, data: nganhNgheTongHop },
          { condition: this.nncxcq, data: cayXanhCanhQuan },
          { condition: this.nngd, data: giaoDuc },
        ];
        this.formValues.d = mapping
          .filter(item => item.condition)
          .flatMap(item => item.data);
        this.formValues.d.forEach((item, index) => {
          item.id = index + 1;
        })
        // GDN
        this.formValues2.d = this.formValues.d;
        const [doc, doc2, doc3, doc4] = docs;
        const outBlob = this.renderToBlob(doc, this.formValues);
        const outBlob2 = this.renderToBlob(doc2, this.formValues2);
        const outBlob3 = this.renderToBlob(doc3, this.formValues3);
        const outBlob4 = this.renderToBlob(doc4, this.formValues4, { rotateDobVertical: true });

        let fileArr = [
          {
            name: 'Điều lệ',
            data: outBlob,
          },
          {
            name: 'GĐN đăng ký doanh nghiệp',
            data: outBlob2,
          },
          {
            name: 'Giấy ủy quyền',
            data: outBlob3,
          },
          {
            name: 'DANH SÁCH CHỦ SỞ HỮU HƯỞNG LỢI CỦA DOANH NGHIỆP',
            data: outBlob4,
          },
        ];

        // Tải file tự động theo định dạng người dùng lựa chọn (DOCX hoặc PDF)
        await exportFilesWithFormats(
          fileArr,
          this.exportFormats,
          'Đăng ký kinh doanh 1 thành viên'
        );
        // this.resetAll();
      } catch (error) {
        alert("không thể tạo file: " + error.message);
        console.log(JSON.stringify(error, null, 2));
        console.log(error.properties.errors);
      } finally {
        this.updating = false;
        loading.style.display = "none";
      }
    },
    async fetchDocBuffer(fileId) {
      const res = await gapi.client.drive.files.get(
        { fileId, alt: "media" },
        { responseType: "arraybuffer" }
      );
      return res.body;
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

    renderToBlob(doc, data, options = {}) {
      doc.render(data);
      enforceTimesNewRoman(doc.getZip());
      const zip = doc.getZip();

      // Nếu yêu cầu xoay dọc ngày sinh từ dưới lên trên (Bottom-to-Top: btLr) và căn CENTER
      if (options.rotateDobVertical) {
        try {
          const docXmlFile = zip.file('word/document.xml');
          if (docXmlFile) {
            let xml = docXmlFile.asText();
            // Tìm các ô bảng chứa ngày sinh dd/mm/yyyy và chèn <w:textDirection w:val="btLr"/> + căn center tuyệt đối
            xml = xml.replace(/<w:tc[\s\S]*?<\/w:tc>/g, (tc) => {
              const textOnly = tc.replace(/<[^>]+>/g, '').trim();
              if (/\b\d{1,2}[/.-]\d{1,2}[/.-]\d{4}\b/.test(textOnly)) {
                let modified = tc;

                // 1. Căn giữa theo chiều dọc ô bảng (vertical alignment: center)
                if (modified.includes('<w:vAlign')) {
                  modified = modified.replace(/<w:vAlign[^>]*\/>/, '<w:vAlign w:val="center"/>');
                } else if (modified.includes('<w:tcPr>')) {
                  modified = modified.replace('<w:tcPr>', '<w:tcPr><w:vAlign w:val="center"/>');
                }

                // 2. Căn giữa đoạn văn (horizontal alignment: center)
                if (modified.includes('<w:jc')) {
                  modified = modified.replace(/<w:jc[^>]*\/>/, '<w:jc w:val="center"/>');
                } else if (modified.includes('<w:pPr>')) {
                  modified = modified.replace('<w:pPr>', '<w:pPr><w:jc w:val="center"/>');
                }

                // 3. Xóa thụt lề thừa (w:ind) có thể làm lệch vị trí center
                modified = modified.replace(/<w:ind[^>]*\/>/g, '<w:ind w:left="0" w:right="0" w:firstLine="0"/>');

                // 4. Xoay dọc từ dưới lên trên (btLr)
                if (modified.includes('<w:textDirection')) {
                  modified = modified.replace(/<w:textDirection[^>]*\/>/, '<w:textDirection w:val="btLr"/>');
                } else if (modified.includes('<w:tcPr>')) {
                  modified = modified.replace('<w:tcPr>', '<w:tcPr><w:textDirection w:val="btLr"/>');
                } else if (modified.includes('<w:tcPr/>')) {
                  modified = modified.replace('<w:tcPr/>', '<w:tcPr><w:textDirection w:val="btLr"/><w:vAlign w:val="center"/></w:tcPr>');
                } else {
                  modified = modified.replace('<w:tc>', '<w:tc><w:tcPr><w:textDirection w:val="btLr"/><w:vAlign w:val="center"/></w:tcPr>');
                }

                return modified;
              }
              return tc;
            });
            zip.file('word/document.xml', xml);
          }
        } catch (e) {
          console.warn('Lỗi khi xoay dọc textDirection ngày sinh:', e);
        }
      }

      return zip.generate({
        type: "blob",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
    },
    isGenderField(ph) {
      return isGenderField(ph);
    },
    extractDocId(url) {
      const match = url.match(/\/document\/d\/([a-zA-Z0-9-_]+)/);
      return match ? match[1] : null;
    },
    sortCustom(arr) {
      const nonLogin = arr.filter(k => !String(k).startsWith('Login_'));
      const loginFields = arr.filter(k => String(k).startsWith('Login_'));

      nonLogin.sort((a, b) => {
        const prefixA = a.substring(0, 4);
        const prefixB = b.substring(0, 4);
        if (prefixA === prefixB) return a.localeCompare(b);
        return prefixA.localeCompare(prefixB);
      });

      return [...nonLogin, ...loginFields];
    }
  }
}
</script>
