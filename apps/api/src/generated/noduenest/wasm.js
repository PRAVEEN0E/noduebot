
Object.defineProperty(exports, "__esModule", { value: true });

const {
  Decimal,
  objectEnumValues,
  makeStrictEnum,
  Public,
  getRuntime,
  skip
} = require('./runtime/index-browser.js')


const Prisma = {}

exports.Prisma = Prisma
exports.$Enums = {}

/**
 * Prisma Client JS version: 5.22.0
 * Query Engine version: 605197351a3c8bdd595af2d2a9bc3025bca48ea2
 */
Prisma.prismaVersion = {
  client: "5.22.0",
  engine: "605197351a3c8bdd595af2d2a9bc3025bca48ea2"
}

Prisma.PrismaClientKnownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientKnownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)};
Prisma.PrismaClientUnknownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientUnknownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientRustPanicError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientRustPanicError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientInitializationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientInitializationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientValidationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientValidationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.NotFoundError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`NotFoundError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.Decimal = Decimal

/**
 * Re-export of sql-template-tag
 */
Prisma.sql = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`sqltag is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.empty = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`empty is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.join = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`join is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.raw = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`raw is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.validator = Public.validator

/**
* Extensions
*/
Prisma.getExtensionContext = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.getExtensionContext is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.defineExtension = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.defineExtension is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}

/**
 * Shorthand utilities for JSON filtering
 */
Prisma.DbNull = objectEnumValues.instances.DbNull
Prisma.JsonNull = objectEnumValues.instances.JsonNull
Prisma.AnyNull = objectEnumValues.instances.AnyNull

Prisma.NullTypes = {
  DbNull: objectEnumValues.classes.DbNull,
  JsonNull: objectEnumValues.classes.JsonNull,
  AnyNull: objectEnumValues.classes.AnyNull
}



/**
 * Enums
 */

exports.Prisma.TransactionIsolationLevel = makeStrictEnum({
  ReadUncommitted: 'ReadUncommitted',
  ReadCommitted: 'ReadCommitted',
  RepeatableRead: 'RepeatableRead',
  Serializable: 'Serializable'
});

exports.Prisma.SubjectScalarFieldEnum = {
  id: 'id',
  name: 'name',
  code: 'code',
  type: 'type',
  createdAt: 'createdAt',
  createdById: 'createdById',
  collegeId: 'collegeId',
  syllabusText: 'syllabusText',
  semester: 'semester',
  examDate: 'examDate',
  examSession: 'examSession',
  deletedAt: 'deletedAt'
};

exports.Prisma.AnnouncementScalarFieldEnum = {
  id: 'id',
  title: 'title',
  content: 'content',
  type: 'type',
  priority: 'priority',
  createdById: 'createdById',
  createdAt: 'createdAt',
  expiresAt: 'expiresAt',
  collegeId: 'collegeId',
  deletedAt: 'deletedAt',
  cancelledAt: 'cancelledAt',
  cancelledById: 'cancelledById',
  publishedAt: 'publishedAt',
  scheduledAt: 'scheduledAt',
  status: 'status'
};

exports.Prisma.ApiKeyScalarFieldEnum = {
  id: 'id',
  name: 'name',
  keyPrefix: 'keyPrefix',
  keyHash: 'keyHash',
  userId: 'userId',
  collegeId: 'collegeId',
  permissions: 'permissions',
  lastUsedAt: 'lastUsedAt',
  expiresAt: 'expiresAt',
  active: 'active',
  createdAt: 'createdAt',
  lastIp: 'lastIp',
  lastRoute: 'lastRoute',
  lastStatus: 'lastStatus',
  lastSuccessAt: 'lastSuccessAt',
  lastUserAgent: 'lastUserAgent',
  rateLimitMax: 'rateLimitMax',
  rateLimitWindowSec: 'rateLimitWindowSec',
  requestCount: 'requestCount'
};

exports.Prisma.AssignmentScalarFieldEnum = {
  id: 'id',
  studentId: 'studentId',
  subjectId: 'subjectId',
  fileUrl: 'fileUrl',
  aiFeedback: 'aiFeedback',
  submittedAt: 'submittedAt',
  fileSize: 'fileSize',
  mimeType: 'mimeType',
  originalName: 'originalName'
};

exports.Prisma.AuditLogScalarFieldEnum = {
  id: 'id',
  action: 'action',
  details: 'details',
  userId: 'userId',
  userEmail: 'userEmail',
  collegeId: 'collegeId',
  createdAt: 'createdAt',
  ip: 'ip',
  userAgent: 'userAgent'
};

exports.Prisma.CollegeScalarFieldEnum = {
  id: 'id',
  name: 'name',
  domain: 'domain',
  createdAt: 'createdAt',
  logoUrl: 'logoUrl',
  primaryColor: 'primaryColor',
  secondaryColor: 'secondaryColor',
  affiliationText: 'affiliationText',
  controllerName: 'controllerName',
  principalName: 'principalName',
  workflow: 'workflow',
  isMaintenanceMode: 'isMaintenanceMode',
  deletedAt: 'deletedAt'
};

exports.Prisma.CustomRoleScalarFieldEnum = {
  id: 'id',
  name: 'name',
  description: 'description',
  permissions: 'permissions',
  createdAt: 'createdAt',
  collegeId: 'collegeId'
};

exports.Prisma.EvaluationScalarFieldEnum = {
  id: 'id',
  studentId: 'studentId',
  subjectId: 'subjectId',
  staffId: 'staffId',
  cat1: 'cat1',
  cat2: 'cat2',
  cat3: 'cat3',
  assignment1: 'assignment1',
  assignment2: 'assignment2',
  assignment3: 'assignment3',
  assignment4: 'assignment4',
  assignment5: 'assignment5',
  activity1: 'activity1',
  activity2: 'activity2',
  modelLabMarks: 'modelLabMarks',
  attendancePercent: 'attendancePercent',
  internalMarksTotal: 'internalMarksTotal',
  staffApproved: 'staffApproved',
  approvedAt: 'approvedAt',
  remedial1: 'remedial1',
  remedial2: 'remedial2',
  remedial3: 'remedial3',
  aiPrediction: 'aiPrediction',
  rejectedAt: 'rejectedAt',
  rejectionReason: 'rejectionReason',
  staffRejected: 'staffRejected'
};

exports.Prisma.ExamAttendanceScalarFieldEnum = {
  id: 'id',
  studentId: 'studentId',
  subjectId: 'subjectId',
  scannedById: 'scannedById',
  scannedAt: 'scannedAt',
  verified: 'verified',
  session: 'session',
  date: 'date'
};

exports.Prisma.FeeRecordScalarFieldEnum = {
  id: 'id',
  studentId: 'studentId',
  feeBalance: 'feeBalance',
  feeClearedAuto: 'feeClearedAuto',
  feeClearedManual: 'feeClearedManual',
  clearedAt: 'clearedAt'
};

exports.Prisma.HallTicketScalarFieldEnum = {
  id: 'id',
  studentId: 'studentId',
  isUnlocked: 'isUnlocked',
  pdfUrl: 'pdfUrl',
  generatedAt: 'generatedAt',
  qrCodeData: 'qrCodeData',
  verificationCode: 'verificationCode'
};

exports.Prisma.LicenseScalarFieldEnum = {
  id: 'id',
  key: 'key',
  customerName: 'customerName',
  email: 'email',
  plan: 'plan',
  seats: 'seats',
  status: 'status',
  issuedAt: 'issuedAt',
  expiresAt: 'expiresAt',
  maxColleges: 'maxColleges',
  features: 'features',
  createdAt: 'createdAt'
};

exports.Prisma.LoginHistoryScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  email: 'email',
  role: 'role',
  collegeId: 'collegeId',
  success: 'success',
  ip: 'ip',
  userAgent: 'userAgent',
  browser: 'browser',
  device: 'device',
  os: 'os',
  reason: 'reason',
  createdAt: 'createdAt'
};

exports.Prisma.MaterialScalarFieldEnum = {
  id: 'id',
  title: 'title',
  description: 'description',
  fileUrl: 'fileUrl',
  fileType: 'fileType',
  category: 'category',
  subjectId: 'subjectId',
  uploadedById: 'uploadedById',
  createdAt: 'createdAt',
  mimeType: 'mimeType',
  originalName: 'originalName'
};

exports.Prisma.NotificationScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  title: 'title',
  message: 'message',
  type: 'type',
  isRead: 'isRead',
  createdAt: 'createdAt'
};

exports.Prisma.PushSubscriptionScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  endpoint: 'endpoint',
  p256dh: 'p256dh',
  auth: 'auth',
  userAgent: 'userAgent',
  createdAt: 'createdAt'
};

exports.Prisma.RiskScoreScalarFieldEnum = {
  id: 'id',
  studentId: 'studentId',
  collegeId: 'collegeId',
  score: 'score',
  band: 'band',
  trend: 'trend',
  drivers: 'drivers',
  narrative: 'narrative',
  actions: 'actions',
  modelVersion: 'modelVersion',
  createdAt: 'createdAt'
};

exports.Prisma.RiskSnapshotScalarFieldEnum = {
  id: 'id',
  collegeId: 'collegeId',
  runAt: 'runAt',
  studentsScored: 'studentsScored',
  avgScore: 'avgScore',
  criticalCount: 'criticalCount',
  highCount: 'highCount',
  mediumCount: 'mediumCount',
  lowCount: 'lowCount',
  insufficientData: 'insufficientData',
  byDepartment: 'byDepartment',
  modelVersion: 'modelVersion'
};

exports.Prisma.SessionScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  refreshHash: 'refreshHash',
  tokenFamily: 'tokenFamily',
  ip: 'ip',
  userAgent: 'userAgent',
  browser: 'browser',
  os: 'os',
  device: 'device',
  expiresAt: 'expiresAt',
  lastActiveAt: 'lastActiveAt',
  revokedAt: 'revokedAt',
  revokedById: 'revokedById',
  createdAt: 'createdAt'
};

exports.Prisma.SettingScalarFieldEnum = {
  id: 'id',
  key: 'key',
  category: 'category',
  value: 'value',
  updatedById: 'updatedById',
  updatedAt: 'updatedAt'
};

exports.Prisma.StaffSubjectScalarFieldEnum = {
  id: 'id',
  staffId: 'staffId',
  subjectId: 'subjectId'
};

exports.Prisma.StudentQueryScalarFieldEnum = {
  id: 'id',
  subjectId: 'subjectId',
  studentId: 'studentId',
  message: 'message',
  response: 'response',
  respondedBy: 'respondedBy',
  respondedAt: 'respondedAt',
  isResolved: 'isResolved',
  createdAt: 'createdAt'
};

exports.Prisma.StudentSubjectScalarFieldEnum = {
  id: 'id',
  studentId: 'studentId',
  subjectId: 'subjectId'
};

exports.Prisma.UserScalarFieldEnum = {
  id: 'id',
  name: 'name',
  email: 'email',
  passwordHash: 'passwordHash',
  role: 'role',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  registerNumber: 'registerNumber',
  signatureUrl: 'signatureUrl',
  collegeId: 'collegeId',
  customRoleId: 'customRoleId',
  department: 'department',
  className: 'className',
  customClearance: 'customClearance',
  passwordChangedAt: 'passwordChangedAt',
  needsPasswordChange: 'needsPasswordChange',
  passwordSetupToken: 'passwordSetupToken',
  passwordSetupTokenExpires: 'passwordSetupTokenExpires',
  createdById: 'createdById',
  dob: 'dob',
  disabled: 'disabled',
  deletedAt: 'deletedAt',
  failedLoginCount: 'failedLoginCount',
  lastLoginAt: 'lastLoginAt',
  lastLoginIp: 'lastLoginIp',
  lockedUntil: 'lockedUntil',
  mfaEnabled: 'mfaEnabled',
  mfaSecret: 'mfaSecret',
  mfaTokens: 'mfaTokens'
};

exports.Prisma.UserPreferenceScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  theme: 'theme',
  settings: 'settings',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SortOrder = {
  asc: 'asc',
  desc: 'desc'
};

exports.Prisma.NullableJsonNullValueInput = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull
};

exports.Prisma.JsonNullValueInput = {
  JsonNull: Prisma.JsonNull
};

exports.Prisma.QueryMode = {
  default: 'default',
  insensitive: 'insensitive'
};

exports.Prisma.NullsOrder = {
  first: 'first',
  last: 'last'
};

exports.Prisma.JsonNullValueFilter = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull,
  AnyNull: Prisma.AnyNull
};
exports.SubjectType = exports.$Enums.SubjectType = {
  FULL_THEORY: 'FULL_THEORY',
  FULL_LAB: 'FULL_LAB',
  THEORY_WITH_LAB: 'THEORY_WITH_LAB'
};

exports.Role = exports.$Enums.Role = {
  MENTOR: 'MENTOR',
  STAFF: 'STAFF',
  STUDENT: 'STUDENT',
  SUPERADMIN: 'SUPERADMIN'
};

exports.Prisma.ModelName = {
  Subject: 'Subject',
  Announcement: 'Announcement',
  ApiKey: 'ApiKey',
  Assignment: 'Assignment',
  AuditLog: 'AuditLog',
  College: 'College',
  CustomRole: 'CustomRole',
  Evaluation: 'Evaluation',
  ExamAttendance: 'ExamAttendance',
  FeeRecord: 'FeeRecord',
  HallTicket: 'HallTicket',
  License: 'License',
  LoginHistory: 'LoginHistory',
  Material: 'Material',
  Notification: 'Notification',
  PushSubscription: 'PushSubscription',
  RiskScore: 'RiskScore',
  RiskSnapshot: 'RiskSnapshot',
  Session: 'Session',
  Setting: 'Setting',
  StaffSubject: 'StaffSubject',
  StudentQuery: 'StudentQuery',
  StudentSubject: 'StudentSubject',
  User: 'User',
  UserPreference: 'UserPreference'
};

/**
 * This is a stub Prisma Client that will error at runtime if called.
 */
class PrismaClient {
  constructor() {
    return new Proxy(this, {
      get(target, prop) {
        let message
        const runtime = getRuntime()
        if (runtime.isEdge) {
          message = `PrismaClient is not configured to run in ${runtime.prettyName}. In order to run Prisma Client on edge runtime, either:
- Use Prisma Accelerate: https://pris.ly/d/accelerate
- Use Driver Adapters: https://pris.ly/d/driver-adapters
`;
        } else {
          message = 'PrismaClient is unable to run in this browser environment, or has been bundled for the browser (running in `' + runtime.prettyName + '`).'
        }
        
        message += `
If this is unexpected, please open an issue: https://pris.ly/prisma-prisma-bug-report`

        throw new Error(message)
      }
    })
  }
}

exports.PrismaClient = PrismaClient

Object.assign(exports, Prisma)
