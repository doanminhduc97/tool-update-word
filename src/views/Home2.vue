<template>
<div class="editor">
  <PageLoader v-if="pageLoading" title="Đang tải hồ sơ ĐKKD nhiều thành viên..." :error="pageError" @retry="loadData" />
  <template v-else>
    <div class="card common-card" style="margin-bottom: 24px; text-align: center;">
      <h2 style="font-size: 1.25rem; font-weight: 700; color: #0284c7;">Hồ sơ đăng ký kinh doanh nhiều thành viên</h2>
    </div>
  <section v-show="companyPlaceholders.length" class="card common-card">
    <h3 class="title-form">Thông Tin Công Ty</h3>
    <form>
      <div v-for="ph in companyPlaceholders" :key="'comp-' + ph" class="form-group">
        <label :for="'comp-' + ph">{{ formatLabel(ph, 'c') }}</label>
        <PhongDkkdInput v-if="ph === 'Phòng ĐKKD Tỉnh/TP' || ph === 'Cơ quan đăng ký kinh doanh cấp tỉnh'" :input-id="'comp-' + ph" v-model="companyValues[ph]" />
        <GenderRadio v-else-if="isGenderField(ph)" :name="'comp-' + ph" v-model="companyValues[ph]" />
        <input v-else type="text" :id="'comp-' + ph" v-model="companyValues[ph]" required>
      </div>
    </form>
  </section>
  <section v-show="this.placeholdersCommon.length" class="card members-card">
    <div class="card-head">
      <h3 class="title-form">Danh Sách Thành Viên</h3>
      <div class="card-actions">
        <!-- <input type="file" accept="image/*" multiple ref="cccdInput" hidden @change="importCccd">
        <button type="button" @click="triggerCccdImport" class="btn-add" :disabled="cccdBusy">{{ cccdBusy ? 'Đang đọc ảnh...' : '📷 Import ảnh CCCD' }}</button> -->
        <button type="button" @click="addUser" class="btn-add">Thêm thành viên</button>
      </div>
    </div>
    <!-- <p v-if="cccdStatus" class="cccd-status">{{ cccdStatus }}</p>
    <p class="cccd-hint">Mẹo: copy/chụp ảnh CCCD (chụp màn hình Win+Shift+S hoặc Ctrl+C) rồi bấm <b>Ctrl + V</b> ngay trên trang để đọc tự động.</p> -->
    <p class="cccd-hint">Lưu ý: Thành viên đầu tiên sẽ là <b>Người Đại Diện Pháp Luật &amp; Chủ Tịch HĐTV</b>.</p>
    <template v-if="userInfoForm.length > 0">
      <div v-for="(item, index) in userInfoForm" :key="index" class="member-card">
        <div class="member-head">
          <h4 class="member-title">Thành viên {{ index + 1 }}</h4>
          <button type="button" v-on:click="removeUser(index)" class="btn-remove">Xóa</button>
        </div>
        <div class="member-grid">
          <div class="form-group">
            <label>Họ và tên</label>
            <input type="text" v-model="item.name">
          </div>
          <div class="form-group">
            <label>Giới tính</label>
            <GenderRadio :name="'tv-gender-' + index" v-model="item.gender" />
          </div>
          <div class="form-group">
            <label>Ngày sinh</label>
            <input type="text" v-model="item.birthday">
          </div>
          <div class="form-group">
            <label>Số định danh cá nhân</label>
            <input type="text" v-model="item.idNumber">
          </div>
          <div class="form-group">
            <label>Số nhà</label>
            <input type="text" v-model="item.homeNumber">
          </div>
          <div class="form-group">
            <label>Phường</label>
            <input type="text" v-model="item.ward">
          </div>
          <div class="form-group">
            <label>Tỉnh</label>
            <input type="text" v-model="item.city">
          </div>
          <div class="form-group">
            <label>Vốn bằng số</label>
            <input type="text" v-model="item.vbs">
          </div>
          <div class="form-group">
            <label>Vốn bằng chữ</label>
            <input type="text" v-model="item.vbc">
          </div>
          <div class="form-group">
            <label>Tỉ lệ %</label>
            <input type="text" v-model="item.tl">
          </div>
          <div class="form-group">
            <label>Chức danh</label>
            <input type="text" v-model="item.position">
          </div>
        </div>
      </div>
    </template>
    <p v-else class="empty-hint">Chưa có thành viên nào. Nhấn "Thêm thành viên" để bắt đầu.</p>
  </section>
  <section v-show="placeholdersCommon.length" class="card">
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
  <section v-show="authorizedPersonPlaceholders.length" class="card common-card">
    <h3 class="title-form">Thông Tin Người Được Ủy Quyền</h3>
    <form>
      <div v-for="ph in authorizedPersonPlaceholders" :key="'auth-' + ph" class="form-group">
        <label :for="'auth-' + ph">{{ formatLabel(ph, 'c') }}</label>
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
    v-show="placeholdersCommon.length"
    :files="exportFilesList"
    v-model="exportFormats"
  />
  <section v-show="placeholdersCommon.length" class="btn-group">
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
import { parseCccdFront } from '@/services/cccd-ocr';
import { checkExportBalance, deductExportFee } from '@/services/wallet';
import FileExportFormatSelector from '@/components/FileExportFormatSelector.vue';
import { exportFilesWithFormats } from '@/services/fileExportService';
import { useAuth } from '@/stores/auth';
import { autofillLoginPlaceholders } from '@/lib/loginPlaceholders';
import { enforceTimesNewRoman } from '@/lib/fontHelper';
import { isGenderField } from '@/lib/genderHelper';
import { filterCshHuongLoiList } from '@/lib/cshHelper';
export default {
  components: {
    FileExportFormatSelector,
  },
  data() {
    return {
      fileId: "",
      fileContent: "",
      docLink: 'https://docs.google.com/document/d/1lMJeBwEhvIKEP-m2sSoXAkKc46FfGnFo/edit?usp=drive_link&ouid=107831693588829116850&rtpof=true&sd=true',
      link1: 'https://docs.google.com/document/d/19pavHMojA-QjNqLUEXI0KCUXhGTGMj8F/edit?usp=drive_link&ouid=107831693588829116850&rtpof=true&sd=true',
      link2: 'https://docs.google.com/document/d/1QYSLSKw263s8A5pk8Lkc-RxcQ542Srn-/edit?usp=drive_link&ouid=107831693588829116850&rtpof=true&sd=true',
      link3: 'https://docs.google.com/document/d/1fH_2eBuQlFBzR96zmN7dcdCIFg5iEOuo/edit?usp=drive_link&ouid=107831693588829116850&rtpof=true&sd=true',
      link4: 'https://docs.google.com/document/d/1P79aPAzAIl6Ag_BRAqiWpSfYRrwal1Jf/edit?usp=sharing&ouid=107831693588829116850&rtpof=true&sd=true',
      updating: false,
      previewHtml: '',
      downloadUrl: '',
      exportFilesList: [
        { name: '2. Điều lệ công ty' },
        { name: '1. GĐN Đăng ký doanh nghiệp' },
        { name: '4. Giấy ủy quyền' },
        { name: '5. DANH SÁCH CHỦ SỞ HỮU HƯỞNG LỢI CỦA DOANH NGHIỆP' },
        { name: '3. Danh sách thành viên' },
      ],
      exportFormats: {
        '2. Điều lệ công ty': 'docx',
        '1. GĐN Đăng ký doanh nghiệp': 'docx',
        '4. Giấy ủy quyền': 'docx',
        '5. DANH SÁCH CHỦ SỞ HỮU HƯỞNG LỢI CỦA DOANH NGHIỆP': 'docx',
        '3. Danh sách thành viên': 'docx',
      },
      placeholders: [],
      placeholders2: [],
      companyPlaceholders: [],
      companyValues: {},
      repPlaceholders: [],
      repValues: {},
      authorizedPersonPlaceholders: [],
      authorizedPersonValues: {},
      placeholders3: [],
      placeholders4: [],
      placeholders5: [],
      placeholdersCommon: [],
      formValues: {},
      formValues2: {},
      formValues3: {},
      formValues4: {},
      formValues5: {},
      formValuesCommon: {},
      uniq: [],
      uniq2: [],
      uniq3: [],
      uniq4: [],
      uniq5: [],
      nngd: false,
      nncxcq: false,
      nnth: false,
      bbqa: false,
      nnxd: false,
      nnmm: false,
      nnbbth: false,
      userInfoForm: [],
      cccdBusy: false,
      cccdStatus: '',
      pageLoading: true,
      pageError: null,
    };
  },

  async mounted() {
    window.addEventListener('paste', this.onCccdPaste);
    await this.loadData();
  },
  beforeUnmount() {
    window.removeEventListener('paste', this.onCccdPaste);
  },
  computed: {
    otherFilesWithPlaceholders() {
      const files = [
        { name: 'Điều lệ.docx', type: 'f0', placeholders: this.placeholders, formValues: this.formValues },
        { name: 'GĐN đăng ký doanh nghiệp.docx', type: 'f1', placeholders: this.placeholders2, formValues: this.formValues2 },
        { name: 'Giấy ủy quyền.docx', type: 'f2', placeholders: this.placeholders3, formValues: this.formValues3 },
        { name: 'DANH SÁCH CHỦ SỞ HỮU HƯỞNG LỢI CỦA DOANH NGHIỆP.docx', type: 'f3', placeholders: this.placeholders4, formValues: this.formValues4 },
        { name: 'Danh sách thành viên.docx', type: 'f4', placeholders: this.placeholders5, formValues: this.formValues5 },
      ];
      return files
        .map(f => ({
          ...f,
          otherPlaceholders: (f.placeholders || []).filter(ph =>
            !this.isCompanyField(ph) &&
            !this.isRepField(ph) &&
            !this.isLoginField(ph) &&
            !this.isExcludedField(ph)
          ),
        }))
        .filter(f => f.otherPlaceholders.length > 0);
    },
  },
  methods: {
    isExcludedField(ph) {
      if (!ph) return true;
      const t = String(ph).trim();
      if (['#nganhList', '/nganhList', '#listUser', '/listUser', '#listUser2', '/listUser2', 'code', 'name', 'id'].includes(t)) {
        return true;
      }
      if (t.includes('tv1') || t.includes('tv2')) return true;
      return false;
    },
    isCompanyField(ph) {
      if (!ph) return false;
      const s = String(ph).trim().toLowerCase();
      if (s.includes('đại diện') || s.includes('đại điện') || s.includes('chủ tịch') || s.startsWith('login_')) {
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
    isRepField(ph) {
      if (!ph) return false;
      const s = String(ph).trim().toLowerCase();
      if (s.startsWith('login_') || this.isExcludedField(ph)) return false;
      return s.includes('đại diện') || s.includes('đại điện') || s.includes('chủ tịch');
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
    formatLabel(ph, type) {
      if (!ph) return ''
      let s = String(ph).trim()
      if (s.startsWith('Login_')) {
        return s.slice(6).trim()
      }
      if (s.startsWith('ct_')) {
        const raw = s.slice(3).trim()
        if (raw) {
          if (raw.toLowerCase() === 'tỉnh') return 'Tỉnh/TP (Công ty)'
          const capitalized = raw.charAt(0).toUpperCase() + raw.slice(1)
          return capitalized + ' (Công ty)'
        }
      }
      if (s.startsWith('CSH cũ_')) {
        const raw = s.slice(7).trim()
        if (raw) {
          const capitalized = raw.charAt(0).toUpperCase() + raw.slice(1)
          return capitalized + ' (CSH cũ)'
        }
      }
      if (s.toLowerCase() === 'họ tên csh cũ') {
        return 'Họ tên (CSH cũ)'
      }
      if (type === 'c') {
        return s.includes('ct_') ? s.slice(3) : s
      }
      if (type === 'f0' || type === 'f1') {
        return s.includes('ct_') ? s.slice(4) : s
      }
      return s
    },
    removeUser(index) {
      this.userInfoForm.splice(index, 1);
    },
    triggerCccdImport() {
      this.$refs.cccdInput.click();
    },
    getImagesFromPaste(ev) {
      const items = (ev.clipboardData || ev.originalEvent?.clipboardData)?.items || [];
      const files = [];
      for (const it of items) {
        if (it.kind === 'file' && it.type && it.type.startsWith('image/')) {
          const f = it.getAsFile();
          if (f) files.push(f);
        }
      }
      return files;
    },
    onCccdPaste(ev) {
      const files = this.getImagesFromPaste(ev);
      if (!files.length) return;
      ev.preventDefault();
      this.handleCccdFiles(files, 'ảnh vừa dán');
    },
    async handleCccdFiles(files, label = 'ảnh') {
      if (!files.length || this.cccdBusy) return;
      this.cccdBusy = true;
      try {
        for (const file of files) {
          const name = file.name && file.name !== 'image.png' ? file.name : `${label} (bộ nhớ đệm)`;
          this.cccdStatus = `Đang đọc ${name}...`;
          try {
            const data = await parseCccdFront(file, (p) => {
              if (p.status === 'recognizing text') {
                this.cccdStatus = `Đang đọc ${name}: ${Math.round((p.progress || 0) * 100)}%`;
              }
            });
            const idx = this.userInfoForm.length + 1;
            this.userInfoForm.push({
              ...this.emptyMember(),
              name: data.name,
              gender: data.gender,
              birthday: data.birthday,
              idNumber: data.idNumber,
              homeNumber: data.homeNumber,
              ward: data.ward,
              city: data.city,
            });
            this.cccdStatus = `Đã thêm thành viên ${idx} từ ${name} (vui lòng kiểm tra lại)`;
          } catch (err) {
            this.cccdStatus = `Lỗi ${name}: ${err.message || err}`;
          }
        }
      } finally {
        this.cccdBusy = false;
        setTimeout(() => { if (!this.cccdBusy) this.cccdStatus = ''; }, 4000);
      }
    },
    emptyMember() {
      return {
        name: '',
        gender: 'Nam',
        birthday: '',
        idNumber: '',
        homeNumber: '',
        ward: '',
        city: '',
        vbs: '',
        tl: '',
        position: '',
        vbc: ''
      };
    },
    async importCccd(e) {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      if (!files.length) return;
      await this.handleCccdFiles(files);
    },
    addUser() {
      this.userInfoForm.push({
        name: '',
        gender: 'Nam',
        birthday: '',
        idNumber: '',
        homeNumber: '',
        ward: '',
        city: '',
        vbs: '',
        tl: '',
        position: '',
        vbc: ''
      })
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

    // login() {
    //   this.tokenClient.requestAccessToken();
    // },
    async getFile() {
      try {
      if (!this.docLink) return alert('Vui Lòng Nhập Link!');
      if (this.docLink) {
        this.fileId = this.extractDocId(this.docLink);
      }
        const [uniq, uniq2, uniq3, uniq4, uniq5] = await Promise.all([
          this.getPlaceholdersFromDoc(this.docLink),
          this.getPlaceholdersFromDoc(this.link1),
          this.getPlaceholdersFromDoc(this.link2),
          this.getPlaceholdersFromDoc(this.link3),
          this.getPlaceholdersFromDoc(this.link4),
        ]);
        
        const {commonAtLeast2, uniqueByArray} = this.analyzeArrays([uniq, uniq2, uniq3, uniq4, uniq5]);
        this.uniq = uniq;
        this.uniq2 = uniq2;
        this.uniq3 = uniq3;
        this.uniq4 = uniq4;
        this.uniq5 = uniq5;
        
        commonAtLeast2.forEach(key => (this.formValuesCommon[key] = ''));
        uniqueByArray[0].forEach(key => (this.formValues[key] = ''));
        uniqueByArray[1].forEach(key => (this.formValues2[key] = ''));
        uniqueByArray[2].forEach(key => (this.formValues3[key] = ''));
        uniqueByArray[3].forEach(key => (this.formValues4[key] = ''));
        uniqueByArray[4].forEach(key => (this.formValues5[key] = ''));
        this.placeholders = uniqueByArray[0];
        
        
        this.placeholders2 = uniqueByArray[1];
        this.placeholders3 = uniqueByArray[2];
        this.placeholders4 = uniqueByArray[3];
        this.placeholders5 = uniqueByArray[4];
        this.placeholdersCommon = commonAtLeast2;
        
        // object table word
        const filterByPrefix = (arr, keyword) => arr.filter(item => item.includes(keyword));
        const tv1Items = filterByPrefix(this.placeholdersCommon, 'tv1');
        const removeList = ['#nganhList', '/nganhList', '#listUser', '/listUser', 'code', 'name', 'id', ...tv1Items];
        const removeList2 = ['tv2_Họ tên','#listUser2', '/listUser2'];

        const result = this.placeholdersCommon.filter(item => !removeList.includes(item))
        const result2 = this.placeholders.filter(item => !removeList2.includes(item))
        this.placeholdersCommon = result;
        this.placeholders = result2;

        // Tự động điền các placeholder có tiền tố "Login_" từ user hiện tại
        const currentUser = useAuth().state.user;

        // Phân loại tất cả placeholder vào các block theo đối tượng
        const allPlaceholders = [...new Set([...uniq, ...uniq2, ...uniq3, ...uniq4, ...uniq5])]
          .filter(p => !this.isExcludedField(p));

        this.companyPlaceholders = this.sortCustom(allPlaceholders.filter(p => this.isCompanyField(p))).reverse();
        this.companyValues = {};
        this.companyPlaceholders.forEach(k => {
          this.companyValues[k] = isGenderField(k) ? 'Nam' : '';
        });

        this.repPlaceholders = allPlaceholders.filter(p => this.isRepField(p));
        this.repValues = {};
        this.repPlaceholders.forEach(k => {
          this.repValues[k] = isGenderField(k) ? 'Nam' : '';
        });

        this.authorizedPersonPlaceholders = allPlaceholders.filter(p => this.isLoginField(p));
        this.authorizedPersonValues = {};
        this.authorizedPersonPlaceholders.forEach(k => {
          this.authorizedPersonValues[k] = isGenderField(k) ? 'Nam' : '';
        });

        if (currentUser) {
          autofillLoginPlaceholders(this.companyValues, currentUser);
          autofillLoginPlaceholders(this.repValues, currentUser);
          autofillLoginPlaceholders(this.authorizedPersonValues, currentUser);
          autofillLoginPlaceholders(this.formValuesCommon, currentUser);
          autofillLoginPlaceholders(this.formValues, currentUser);
          autofillLoginPlaceholders(this.formValues2, currentUser);
          autofillLoginPlaceholders(this.formValues3, currentUser);
          autofillLoginPlaceholders(this.formValues4, currentUser);
          autofillLoginPlaceholders(this.formValues5, currentUser);
        }
        // tv1 vốn bằng chữ
        this.placeholders5 = this.placeholders5.filter(item => !item.includes('tv1'));

        this.placeholdersCommon = this.sortCustom(this.placeholdersCommon).reverse();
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
      Object.keys(this.repValues).forEach(k => (this.repValues[k] = isGenderField(k) ? 'Nam' : ''));
      Object.keys(this.authorizedPersonValues).forEach(k => (this.authorizedPersonValues[k] = isGenderField(k) ? 'Nam' : ''));
      Object.keys(this.formValues).forEach(k => this.formValues[k]='');
      Object.keys(this.formValues2).forEach(k => this.formValues2[k]='');
      Object.keys(this.formValues3).forEach(k => this.formValues3[k]='');
      Object.keys(this.formValues4).forEach(k => this.formValues4[k]='');
      Object.keys(this.formValues5).forEach(k => this.formValues5[k]='');
      Object.keys(this.formValuesCommon).forEach(k => this.formValuesCommon[k]='');
      const currentUser = useAuth().state.user;
      if (currentUser) {
        autofillLoginPlaceholders(this.companyValues, currentUser);
        autofillLoginPlaceholders(this.repValues, currentUser);
        autofillLoginPlaceholders(this.authorizedPersonValues, currentUser);
      }
      this.nngd = false;
      this.nncxcq = false;
      this.nnth = false;
      this.bbqa = false;
      this.nnxd = false;
      this.nnmm = false;
      this.nnbbth = false;
      this.userInfoForm = [];
    },
    // APPLY CHANGES
    async applyChanges() {
      if(this.userInfoForm.length === 0) {
        alert("Vui lòng thêm ít nhất 1 thành viên");
        return;
      }
      const loading = document.getElementById("loading-overlay");
      loading.style.display = "flex";
      const firstMember = this.userInfoForm[0] || {};
      this.repPlaceholders.forEach(ph => {
        const s = String(ph).trim().toLowerCase();
        if (s.includes('họ tên') || s.includes('tên')) {
          this.repValues[ph] = firstMember.name || '';
        } else if (s.includes('giới tính')) {
          this.repValues[ph] = firstMember.gender || 'Nam';
        } else if (s.includes('ngày sinh')) {
          this.repValues[ph] = firstMember.birthday || '';
        } else if (s.includes('số định danh') || s.includes('cccd')) {
          this.repValues[ph] = firstMember.idNumber || '';
        } else if (s.includes('số nhà')) {
          this.repValues[ph] = firstMember.homeNumber || '';
        } else if (s.includes('phường')) {
          this.repValues[ph] = firstMember.ward || '';
        } else if (s.includes('tỉnh')) {
          this.repValues[ph] = firstMember.city || '';
        } else if (s.includes('chức danh')) {
          this.repValues[ph] = firstMember.position || '';
        } else if (s.includes('địa chỉ')) {
          this.repValues[ph] = [firstMember.homeNumber, firstMember.ward, firstMember.city].filter(Boolean).join(', ');
        }
      });
      const mergedBlockValues = {
        ...this.companyValues,
        ...this.repValues,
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
        if (this.uniq5.indexOf(key) !== -1) {
          this.formValues5[key] = mergedBlockValues[key];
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
        if (this.uniq5.indexOf(key) !== -1) {
          this.formValues5[key] = this.formValuesCommon[key];
        }
      }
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
          this.extractDocId(this.link4),
        ];

        // fetch song song
        const [buffer, buffer2, buffer3, buffer4, buffer5] = await Promise.all(
          ids.map(id => this.fetchDocBuffer(id))
        );
        // tạo doc
        const docs = [
          this.createDoc(buffer),
          this.createDoc(buffer2),
          this.createDoc(buffer3),
          this.createDoc(buffer4),
          this.createDoc(buffer5),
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
        this.formValues.nganhList = mapping
          .filter(item => item.condition)
          .flatMap(item => item.data);
        this.formValues.nganhList.forEach((item, index) => {
          item.id = index + 1;
        })
        this.formValues2.nganhList = this.formValues.nganhList;
        
        this.formValues5.listUser = this.userInfoForm.map(item => {
          return {
            'tv1_Giới tính': item.gender,
            'tv1_Họ tên': item.name,
            'tv1_Số định danh cá nhân': item.idNumber,
            'tv1_chức danh': item.position,
            'tv1_ngày sinh': item.birthday,
            'tv1_phường': item.ward,
            'tv1_số nhà': item.homeNumber,
            'tv1_tỉ lệ %': item.tl,
            'tv1_tỉnh': item.city,
            'tv1_vốn bằng chữ': item.vbc,
            'tv1_vốn bằng số': item.vbs
          }
        })

        //3. Danh sách thành viên
        this.formValues5 = {
          listUser: this.formValues5.listUser,
          'ct_tỉnh': this.formValues5['ct_tỉnh'],
          'tv1_chức danh': this.formValues5.listUser[0]['tv1_chức danh'],
          'tv1_Họ tên': this.formValues5.listUser[0]['tv1_Họ tên'],
        }
        //5. DANH SÁCH CHỦ SỞ HỮU HƯỞNG LỢI CỦA DOANH NGHIỆP (chỉ hiển thị thành viên có tỷ lệ sở hữu vốn >= 25%)
        this.formValues4.listUser = filterCshHuongLoiList(this.formValues5.listUser, 'von');
        this.formValues4['ct_tỉnh'] = this.formValues5['ct_tỉnh'];
        this.formValues4['tv1_chức danh'] = this.formValues5['tv1_chức danh'];
        this.formValues4['tv1_Họ tên'] = this.formValues5['tv1_Họ tên'];

        //4. Giấy ủy quyền
        this.formValues3['tv1_Họ tên'] = this.formValues5.listUser[0]['tv1_Họ tên'];
        this.formValues3['tv1_Giới tính'] = this.formValues5.listUser[0]['tv1_Giới tính'];
        this.formValues3['tv1_ngày sinh'] = this.formValues5.listUser[0]['tv1_ngày sinh'];
        this.formValues3['tv1_Số định danh cá nhân'] = this.formValues5.listUser[0]['tv1_Số định danh cá nhân'];
        this.formValues3['tv1_số nhà'] = this.formValues5.listUser[0]['tv1_số nhà'];
        this.formValues3['tv1_phường'] = this.formValues5.listUser[0]['tv1_phường'];
        this.formValues3['tv1_tỉnh'] = this.formValues5.listUser[0]['tv1_tỉnh'];

        // 1. GĐN Đăng ký doanh nghiệp
        this.formValues2['tv1_Họ tên'] = this.formValues5.listUser[0]['tv1_Họ tên'];
        this.formValues2['tv1_Giới tính'] = this.formValues5.listUser[0]['tv1_Giới tính'];
        this.formValues2['tv1_ngày sinh'] = this.formValues5.listUser[0]['tv1_ngày sinh'];
        this.formValues2['tv1_Số định danh cá nhân'] = this.formValues5.listUser[0]['tv1_Số định danh cá nhân'];
        this.formValues2['tv1_số nhà'] = this.formValues5.listUser[0]['tv1_số nhà'];
        this.formValues2['tv1_phường'] = this.formValues5.listUser[0]['tv1_phường'];
        this.formValues2['tv1_tỉnh'] = this.formValues5.listUser[0]['tv1_tỉnh'];

        // 2. Điều lệ công ty
        this.formValues.listUser = this.formValues5.listUser;
        this.formValues['tv1_Họ tên'] = this.formValues5.listUser[0]['tv1_Họ tên'];


        const convertToArray2 = (arr) => {
            const result = [];
            for (let i = 0; i < arr.length; i += 2) {
                result.push({
                    'tv1_Họ tên': arr[i]?.['tv1_Họ tên'] ?? "",
                    'tv2_Họ tên': arr[i + 1]?.['tv1_Họ tên'] ?? ""
                });
            }
            return result;
        };

        this.formValues.listUser2 = convertToArray2(this.formValues5.listUser);
        const [doc, doc2, doc3, doc4, doc5] = docs;
        const outBlob = this.renderToBlob(doc, this.formValues);
        const outBlob2 = this.renderToBlob(doc2, this.formValues2);
        const outBlob3 = this.renderToBlob(doc3, this.formValues3);
        const outBlob4 = this.renderToBlob(doc4, this.formValues4, { rotateDobVertical: true });
        const outBlob5 = this.renderToBlob(doc5, this.formValues5);
        let fileArr = [
          {
            name: '2. Điều lệ công ty',
            data: outBlob,
          },
          {
            name: '1. GĐN Đăng ký doanh nghiệp',
            data: outBlob2,
          },
          {
            name: '4. Giấy ủy quyền',
            data: outBlob3,
          },
          {
            name: '5. DANH SÁCH CHỦ SỞ HỮU HƯỞNG LỢI CỦA DOANH NGHIỆP',
            data: outBlob4,
          },
          {
            name: '3. Danh sách thành viên',
            data: outBlob5,
          },  
        ];

        // Tải file tự động theo định dạng người dùng lựa chọn (DOCX hoặc PDF)
        await exportFilesWithFormats(
          fileArr,
          this.exportFormats,
          'Đăng ký kinh doanh nhiều thành viên'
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
    extractDocId(url) {
      const match = url.match(/\/document\/d\/([a-zA-Z0-9-_]+)/);
      return match ? match[1] : null;
    },
    isGenderField(ph) {
      return isGenderField(ph);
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
