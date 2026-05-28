const fs = require('fs/promises');
const path = require('path');
const Evaluation = require('../models/Evaluation');
const User = require('../models/userSchema');
const Certificate = require('../models/certificatesSchema');
const Recollection = require('../models/Recollection');
const CmoEvent = require('../models/eventsSchema');
const CertificateTemplate = require('../models/certTemplateSchema');
const CertificateRecommendation = require('../models/CertificateRecommendation');

const backupDir = path.resolve(__dirname, '../backups');
const backupCollections = [
  ['users', User],
  ['recollections', Recollection],
  ['evaluations', Evaluation],
  ['certificates', Certificate],
  ['certificateTemplates', CertificateTemplate],
  ['certificateRecommendations', CertificateRecommendation],
  ['cmoEvents', CmoEvent]
];

const ensureBackupDir = () => fs.mkdir(backupDir, { recursive: true });

const isBackupFileName = (fileName = '') => /^cms-backup-\d{4}-\d{2}-\d{2}T[\d-]+Z\.json$/.test(fileName);

const getBackupHistory = async () => {
  await ensureBackupDir();
  const fileNames = await fs.readdir(backupDir);
  const backupFiles = await Promise.all(
    fileNames
      .filter(isBackupFileName)
      .map(async (fileName) => {
        const filePath = path.join(backupDir, fileName);
        const stats = await fs.stat(filePath);
        return {
          fileName,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime,
          size: stats.size,
          status: 'ready'
        };
      })
  );

  return backupFiles.sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
};

const createDatabaseBackup = async ({ createdBy = 'system', backupType = 'automated' } = {}) => {
  await ensureBackupDir();
  const collections = {};
  const counts = {};

  for (const [name, Model] of backupCollections) {
    collections[name] = await Model.find({}).lean();
    counts[name] = collections[name].length;
  }

  const createdAt = new Date();
  const fileName = `cms-backup-${createdAt.toISOString().replace(/[:.]/g, '-')}.json`;
  const backup = {
    system: 'Campus Ministries System',
    backupType,
    createdAt,
    createdBy,
    counts,
    collections
  };

  const filePath = path.join(backupDir, fileName);
  await fs.writeFile(filePath, JSON.stringify(backup, null, 2));
  const stats = await fs.stat(filePath);

  return {
    fileName,
    createdAt,
    size: stats.size,
    status: 'ready',
    backupType,
    counts
  };
};

const deleteExpiredBackups = async (retentionDays = 30) => {
  if (!Number.isFinite(retentionDays) || retentionDays <= 0) return 0;

  await ensureBackupDir();
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  const backups = await getBackupHistory();
  let deleted = 0;

  for (const backup of backups) {
    if (new Date(backup.createdAt).getTime() < cutoff) {
      await fs.unlink(path.join(backupDir, backup.fileName));
      deleted += 1;
    }
  }

  return deleted;
};

const getBackupFilePath = (fileName) => path.join(backupDir, fileName);

module.exports = {
  backupDir,
  createDatabaseBackup,
  deleteExpiredBackups,
  ensureBackupDir,
  getBackupFilePath,
  getBackupHistory,
  isBackupFileName
};
