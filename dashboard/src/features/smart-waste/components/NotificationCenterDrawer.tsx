import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import NotificationAddIcon from '@mui/icons-material/NotificationAdd';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { DESIGN_TOKENS } from '@/theme/theme';
import type { BrowserNotificationPermissionState } from '~features/smart-waste/helpers/notifications';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';
import type {
  DashboardNotification,
  LangCode,
  NotificationFilter,
  NotificationSeverity,
} from '~features/smart-waste/types';

interface NotificationCenterDrawerProps {
  open: boolean;
  lang: LangCode;
  strings: DashboardStrings;
  notifications: DashboardNotification[];
  unreadCount: number;
  browserPermission: BrowserNotificationPermissionState;
  browserPushEnabled: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  onToggleSound: () => void;
  onEnableBrowserPush: () => void;
  onSendTestAlert: () => void;
}

const SEVERITY_COLOR: Record<NotificationSeverity, string> = {
  error: DESIGN_TOKENS.brickAlert,
  warning: DESIGN_TOKENS.ochreWarn,
  success: DESIGN_TOKENS.verdigris,
  info: DESIGN_TOKENS.steelWet,
};

function renderSeverityIcon(severity: NotificationSeverity) {
  const color = SEVERITY_COLOR[severity];
  if (severity === 'error') return <ErrorOutlineIcon sx={{ fontSize: 18, color }} />;
  if (severity === 'warning') return <WarningAmberIcon sx={{ fontSize: 18, color }} />;
  if (severity === 'success') return <TaskAltIcon sx={{ fontSize: 18, color }} />;
  return <InfoOutlinedIcon sx={{ fontSize: 18, color }} />;
}

export const NotificationCenterDrawer: React.FC<NotificationCenterDrawerProps> = ({
  open,
  lang,
  strings,
  notifications,
  unreadCount,
  browserPermission,
  browserPushEnabled,
  soundEnabled,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
  onClearAll,
  onToggleSound,
  onEnableBrowserPush,
  onSendTestAlert,
}) => {
  const [filter, setFilter] = useState<NotificationFilter>('ALL');

  const filteredNotifications = useMemo(() => {
    if (filter === 'ALL') return notifications;
    if (filter === 'CRITICAL') return notifications.filter((n) => n.severity === 'error');
    if (filter === 'WARNING') return notifications.filter((n) => n.severity === 'warning');
    return notifications.filter((n) => n.category === 'connection' || n.category === 'system');
  }, [filter, notifications]);

  const filterOptions: { key: NotificationFilter; label: string }[] = [
    { key: 'ALL', label: strings.filterAll },
    { key: 'CRITICAL', label: strings.filterCritical },
    { key: 'WARNING', label: strings.filterWarning },
    { key: 'SYSTEM', label: strings.filterSystem },
  ];

  const pushButtonLabel = (() => {
    if (browserPermission === 'unsupported') return strings.browserPushUnsupported;
    if (browserPermission === 'denied') return strings.browserPushBlocked;
    if (browserPermission === 'granted' && browserPushEnabled) return strings.browserPushEnabled;
    return strings.browserPushEnable;
  })();

  return (
    <Drawer
      anchor={lang === 'ar' ? 'left' : 'right'}
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100vw', sm: 420 },
            maxWidth: '100%',
            bgcolor: DESIGN_TOKENS.graphite,
            backgroundImage: 'none',
            borderInlineStart: `1px solid ${DESIGN_TOKENS.hairline}`,
            display: 'flex',
            flexDirection: 'column',
          },
        },
      }}
    >
      {/* Header */}
      <Box sx={{ px: 2.5, py: 2, borderBottom: `1px solid ${DESIGN_TOKENS.hairline}` }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
          <Stack direction="row" alignItems="center" gap={1.25}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 1.5,
                display: 'grid',
                placeItems: 'center',
                bgcolor: DESIGN_TOKENS.recessed,
                border: `1px solid ${DESIGN_TOKENS.hairline}`,
              }}
            >
              <NotificationsActiveIcon sx={{ color: DESIGN_TOKENS.verdigris, fontSize: 20 }} />
            </Box>
            <Box>
              <Stack direction="row" alignItems="center" gap={1}>
                <Typography variant="subtitle1" fontWeight={700}>
                  {strings.notificationsTitle}
                </Typography>
                {unreadCount > 0 && (
                  <Chip
                    size="small"
                    label={unreadCount}
                    color="primary"
                    sx={{ fontFamily: DESIGN_TOKENS.monoFont, height: 22, fontSize: 11 }}
                  />
                )}
              </Stack>
              <Typography variant="caption" color="text.secondary">
                {strings.notificationsSub}
              </Typography>
            </Box>
          </Stack>

          <IconButton
            onClick={onClose}
            aria-label={strings.cancel}
            sx={{
              minWidth: 44,
              minHeight: 44,
              border: `1px solid ${DESIGN_TOKENS.hairline}`,
              bgcolor: DESIGN_TOKENS.recessed,
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Box>

      {/* Quick Channels & Test Controls */}
      <Box
        sx={{
          px: 2.5,
          py: 1.75,
          bgcolor: DESIGN_TOKENS.recessed,
          borderBottom: `1px solid ${DESIGN_TOKENS.hairline}`,
        }}
      >
        <Stack spacing={1.25}>
          <Stack direction="row" flexWrap="wrap" gap={1}>
            <Button
              size="small"
              variant={browserPermission === 'granted' && browserPushEnabled ? 'contained' : 'outlined'}
              disabled={browserPermission === 'unsupported' || browserPermission === 'denied'}
              startIcon={
                browserPermission === 'granted' && browserPushEnabled ? (
                  <NotificationsOutlinedIcon fontSize="small" />
                ) : (
                  <NotificationsOffIcon fontSize="small" />
                )
              }
              onClick={onEnableBrowserPush}
              sx={{ flex: '1 1 auto', borderColor: DESIGN_TOKENS.hairline }}
            >
              {pushButtonLabel}
            </Button>

            <Tooltip title={soundEnabled ? strings.soundAlertsLabel : strings.soundMutedLabel}>
              <Button
                size="small"
                variant="outlined"
                startIcon={soundEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
                onClick={onToggleSound}
                sx={{
                  borderColor: DESIGN_TOKENS.hairline,
                  color: soundEnabled ? DESIGN_TOKENS.verdigris : 'text.secondary',
                }}
              >
                {soundEnabled ? strings.soundAlertsLabel : strings.soundMutedLabel}
              </Button>
            </Tooltip>
          </Stack>

          <Button
            size="small"
            variant="outlined"
            startIcon={<NotificationAddIcon fontSize="small" />}
            onClick={onSendTestAlert}
            sx={{ borderColor: DESIGN_TOKENS.hairline, justifyContent: 'center' }}
          >
            {strings.sendTestAlert}
          </Button>
        </Stack>
      </Box>

      {/* Filters & Bulk Actions */}
      <Box sx={{ px: 2.5, py: 1.5, borderBottom: `1px solid ${DESIGN_TOKENS.hairline}` }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
          <Stack direction="row" flexWrap="wrap" gap={0.75}>
            {filterOptions.map((opt) => (
              <Chip
                key={opt.key}
                label={opt.label}
                clickable
                onClick={() => setFilter(opt.key)}
                variant={filter === opt.key ? 'filled' : 'outlined'}
                color={filter === opt.key ? 'primary' : 'default'}
                sx={{
                  minHeight: 34,
                  borderColor: DESIGN_TOKENS.hairline,
                  fontWeight: 600,
                  fontSize: '0.75rem',
                }}
              />
            ))}
          </Stack>

          {notifications.length > 0 && (
            <Stack direction="row" gap={0.5}>
              <Tooltip title={strings.markAllRead}>
                <IconButton
                  size="small"
                  onClick={onMarkAllRead}
                  aria-label={strings.markAllRead}
                  sx={{ minWidth: 40, minHeight: 40 }}
                >
                  <DoneAllIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title={strings.clearNotifications}>
                <IconButton
                  size="small"
                  onClick={onClearAll}
                  aria-label={strings.clearNotifications}
                  sx={{ minWidth: 40, minHeight: 40, color: 'error.main' }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </Stack>
      </Box>

      {/* Notifications List */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        {filteredNotifications.length === 0 ? (
          <Stack
            alignItems="center"
            justifyContent="center"
            textAlign="center"
            spacing={1.5}
            sx={{ py: 7, px: 2 }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: 2,
                display: 'grid',
                placeItems: 'center',
                bgcolor: DESIGN_TOKENS.recessed,
                border: `1px solid ${DESIGN_TOKENS.hairline}`,
              }}
            >
              <NotificationsNoneIcon sx={{ color: 'text.secondary', fontSize: 28 }} />
            </Box>
            <Typography variant="subtitle2" fontWeight={700}>
              {strings.emptyNotifications}
            </Typography>
            <Typography variant="caption" color="text.secondary" maxWidth={280}>
              {strings.emptyNotificationsHint}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<NotificationAddIcon fontSize="small" />}
              onClick={onSendTestAlert}
              sx={{ mt: 0.5, borderColor: DESIGN_TOKENS.hairline }}
            >
              {strings.sendTestAlert}
            </Button>
          </Stack>
        ) : (
          <Stack divider={<Divider />} spacing={1}>
            {filteredNotifications.map((item) => {
              const accent = SEVERITY_COLOR[item.severity];
              return (
                <Box
                  key={item.id}
                  onClick={() => onMarkRead(item.id)}
                  sx={{
                    p: 1.5,
                    borderRadius: 1.5,
                    cursor: 'pointer',
                    bgcolor: item.read ? DESIGN_TOKENS.graphite : DESIGN_TOKENS.recessed,
                    border: `1px solid ${DESIGN_TOKENS.hairline}`,
                    borderInlineStart: `3px solid ${accent}`,
                    transition: 'background-color 180ms ease',
                    '&:hover': {
                      bgcolor: DESIGN_TOKENS.recessed,
                    },
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                    <Stack direction="row" alignItems="flex-start" gap={1} flex={1} minWidth={0}>
                      <Box sx={{ pt: 0.2 }}>{renderSeverityIcon(item.severity)}</Box>
                      <Box flex={1} minWidth={0}>
                        <Stack direction="row" alignItems="center" gap={0.75}>
                          {!item.read && (
                            <Box
                              component="span"
                              sx={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                bgcolor: accent,
                                flexShrink: 0,
                              }}
                            />
                          )}
                          <Typography variant="body2" fontWeight={700} noWrap>
                            {item.title}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.35 }}>
                          {item.message}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            display: 'inline-block',
                            mt: 0.6,
                            fontFamily: DESIGN_TOKENS.monoFont,
                            fontSize: '0.72rem',
                          }}
                        >
                          {item.time}
                        </Typography>
                      </Box>
                    </Stack>

                    <IconButton
                      size="small"
                      aria-label="Dismiss notification"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDismiss(item.id);
                      }}
                      sx={{ minWidth: 36, minHeight: 36, color: 'text.secondary' }}
                    >
                      <CloseIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>
    </Drawer>
  );
};

export default NotificationCenterDrawer;
