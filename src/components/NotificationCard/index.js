import * as React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Moment from 'react-moment';
import {
  Badge,
  Box,
  Grid,
  IconButton,
  Menu,
  Stack,
  Typography,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ClearIcon from '@mui/icons-material/Clear';

import {
  collection,
  getDocs,
  limit,
  onSnapshot,
  query,
  where,
  startAfter,
  orderBy,
  updateDoc,
  doc,
  writeBatch,
} from 'firebase/firestore';
import db, { auth } from '../../configs/firebase-config';

import { IMAGES, ROUTES } from '../../configs/constants';
import MuiImageCustom from '../MuiImageCustom';
import { formatRoute } from '../../utils/funcUtils';

const PAGE_SIZE = 5;

const NotificationCard = () => {
  const nav = useNavigate();
  const { currentUser } = useSelector((state) => state.user);
  const currentUserId = currentUser?.id;
  const [count, setCount] = React.useState(0);
  const [badgeCount, setBadgeCount] = React.useState(0);
  const [notifications, setNotifications] = React.useState([]);
  const [lastKey, setLastKey] = React.useState(null);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  React.useEffect(() => {
    if (!db || !currentUserId || !auth?.currentUser) {
      setBadgeCount(0);
      return undefined;
    }

    const notificationsRef = collection(
      db,
      'users',
      `${currentUserId}`,
      'notifications'
    );
    const allQuery = query(
      notificationsRef,
      where('is_deleted', '==', false),
      where('is_read', '==', false)
    );

    const unsubscribe = onSnapshot(
      allQuery,
      (querySnapshot) => {
        let total = 0;
        querySnapshot.forEach(() => {
          total = total + 1;
        });
        setBadgeCount(total);
      },
      () => {
        setBadgeCount(0);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [currentUserId]);

  React.useEffect(() => {
    if (!db || !currentUserId || !auth?.currentUser) {
      setCount(0);
      return undefined;
    }

    const notificationsRef = collection(
      db,
      'users',
      `${currentUserId}`,
      'notifications'
    );
    const allQuery = query(notificationsRef, where('is_deleted', '==', false));

    const unsubscribe = onSnapshot(
      allQuery,
      (querySnapshot) => {
        let total = 0;
        querySnapshot.forEach(() => {
          total = total + 1;
        });
        setCount(total);
      },
      () => {
        setCount(0);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [currentUserId]);

  React.useEffect(() => {
    if (!db || !currentUserId || !auth?.currentUser) {
      setNotifications([]);
      setLastKey(null);
      return undefined;
    }

    const notificationsRef = collection(
      db,
      'users',
      `${currentUserId}`,
      'notifications'
    );
    const first = query(
      notificationsRef,
      where('is_deleted', '==', false),
      orderBy('time', 'desc'),
      limit(PAGE_SIZE)
    );

    const unsubscribe = onSnapshot(
      first,
      (querySnapshot) => {
        const notificationList = [];
        querySnapshot.forEach((doc) => {
          notificationList.push({
            ...doc.data(),
            key: doc.id,
          });
        });
        setNotifications(notificationList);
        setLastKey(querySnapshot.docs[querySnapshot.docs.length - 1] || null);
      },
      () => {
        setNotifications([]);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [currentUserId]);

  const loadMore = async () => {
    if (!db || !currentUserId || !lastKey) {
      return;
    }

    const notificationsRef = collection(
      db,
      'users',
      `${currentUserId}`,
      'notifications'
    );
    const nextQuery = query(
      notificationsRef,
      where('is_deleted', '==', false),
      orderBy('time', 'desc'),
      startAfter(lastKey),
      limit(PAGE_SIZE)
    );

    const nextNotificationList = [];
    const nextQuerySnapshot = await getDocs(nextQuery);
    const lastVisible =
      nextQuerySnapshot.docs[nextQuerySnapshot.docs.length - 1];

    nextQuerySnapshot.forEach((doc) => {
      nextNotificationList.push({
        ...doc.data(),
        key: doc.id,
      });
    });

    setNotifications((prevNotifications) => [
      ...prevNotifications,
      ...nextNotificationList,
    ]);
    setLastKey(lastVisible);
  };

  const handleRemove = (key) => {
    if (!db || !currentUserId) {
      return;
    }

    updateDoc(doc(db, 'users', `${currentUserId}`, 'notifications', key), {
      is_deleted: true,
    })
      .then(() => {
        const index = notifications.findIndex((value) => value.key === key);
        if (index > -1) {
          let newNotifications = [...notifications];
          newNotifications.splice(index, 1);
          setNotifications(newNotifications);
        }
      })
      .catch((error) => {
        console.error('deleted noti failed: ', error);
      });
  };

  const handleRead = (key) => {
    if (!db || !currentUserId) {
      return;
    }

    updateDoc(doc(db, 'users', `${currentUserId}`, 'notifications', key), {
      is_read: true,
    })
      .then(() => {})
      .catch((error) => {
        console.error('read noti failed: ', error);
      });
  };

  const handleRemoveAll = async () => {
    if (!db || !currentUserId) {
      return;
    }

    const notificationsRef = collection(
      db,
      'users',
      `${currentUserId}`,
      'notifications'
    );
    const deleteQuery = query(
      notificationsRef,
      where('is_deleted', '==', false)
    );
    const querySnapshot = await getDocs(deleteQuery);

    const batch = writeBatch(db);

    querySnapshot.forEach((doc) => {
      const docRef = doc.ref;
      batch.update(docRef, { is_deleted: true });
    });

    await batch.commit();
  };

  const handleClickItem = (item) => {
    switch (item.type) {
      case 'SYSTEM':
        handleRead(item.key);
        nav('/');
        break;
      case 'EMPLOYER_VIEWED_RESUME':
        handleRead(item.key);
        nav(`/${ROUTES.JOB_SEEKER.MY_COMPANY}`);
        break;
      case 'EMPLOYER_SAVED_RESUME':
        handleRead(item.key);
        nav(`/${ROUTES.JOB_SEEKER.MY_COMPANY}`);
        break;
      case 'APPLY_STATUS':
        handleRead(item.key);
        nav(`/${ROUTES.JOB_SEEKER.MY_JOB}`);
        break;
      case 'COMPANY_FOLLOWED':
        handleRead(item.key);
        nav(`/${ROUTES.EMPLOYER.PROFILE}`);
        break;
      case 'POST_VERIFY_RESULT':
        handleRead(item.key);
        nav(`/${ROUTES.EMPLOYER.JOB_POST}`);
        break;
      case 'APPLY_JOB':
        handleRead(item.key);
        nav(
          `/${formatRoute(ROUTES.EMPLOYER.PROFILE_DETAIL, item['APPLY_JOB']?.resume_slug)}`
        );
        break;
      default:
        break;
    }

    handleClose();
  };

  if (!currentUserId) {
    return null;
  }

  return (
    <React.Fragment>
      <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'center' }}>
        <IconButton
          size="large"
          aria-label="show new notifications"
          color="inherit"
          onClick={handleClick}
        >
          <Badge badgeContent={badgeCount} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>
      </Box>
      <Menu
        anchorEl={anchorEl}
        id="noti-menu"
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
            mt: 1.5,
            borderRadius: 2,
            width: 500,
            maxHeight: 500,
            '&:before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
             transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
       transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ py: 2, px: 2 }}>
          <Box style={{ overflowY: 'auto', maxHeight: 450 }}>
            <Stack spacing={2} sx={{ p: 1 }}>
              {notifications.length === 0 ? (
                <Typography 
                  textAlign="center" 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ py: 2 }}
                >
                  No notifications yet
                </Typography>
              ) : (
                notifications.map((value, idx) => (
                  <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    key={idx}
                    sx={{
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                      p: 1.5,
                      borderRadius: 2,
                     transition: 'all 0.2s ease-in-out',
                      '&:hover': {
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        bgcolor: 'rgba(0,0,0,0.01)',
                      },
                    }}
                  >
                    <Box
                      sx={{ cursor: 'pointer' }}
                      onClick={() => handleClickItem(value)}
                    >
                      <MuiImageCustom
                        width={65}
                        height={65}
                        src={value?.image || IMAGES.notificationImageDefault}
                        sx={{
                          p: 0.5,
                          borderRadius: 1.5,
                          maxHeight: 150,
                          border: 0.5,
                          borderColor: '#d1c4e9',
                        }}
                        duration={500}
                      />
                    </Box>
                    <Box
                      sx={{ cursor: 'pointer' }}
                      flex={1}
                      onClick={() => handleClickItem(value)}
                    >
                      <Stack spacing={0.5}>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: value?.is_read ===true ? 400 : 600,
                            color: value?.is_read ===true ? 'text.secondary' : 'text.primary',
                          }}
                        >
                          {value.title}
                        </Typography>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ 
                            fontSize: '0.875rem',
                            lineHeight: 1.4 
                          }}
                        >
                          {value.content}
                        </Typography>
                        <Stack 
                          direction="row" 
                          justifyContent="space-between"
                          sx={{ mt: 0.5 }}
                        >
                          <Typography variant="caption" color="text.disabled">
                            <Moment fromNow>{value?.time?.seconds * 1000}</Moment>
                          </Typography>
                          <Typography 
                            variant="caption"
                            sx={{
                              color: value?.is_read ? 'text.disabled' : 'error.main',
                              fontWeight: value?.is_read ? 400 : 500
                            }}
                          >
                            {value?.is_read ===true ? 'Read' : 'New'}
                          </Typography>
                        </Stack>
                      </Stack>
                    </Box>
                    <Box>
                      <IconButton
                        aria-label="delete"
                        color="error"
                        size="small"
                        onClick={() => handleRemove(value.key)}
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Stack>
                ))
              )}
            </Stack>
          </Box>
          <Box>
            <Grid container>
              <Grid item xs={4}></Grid>
              <Grid item xs={4}>
                {Math.ceil(count / PAGE_SIZE) > 1 && (
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Typography
                      fontWeight="bold"
                      textAlign="center"
                      color="GrayText"
                    >
                      <span style={{ cursor: 'pointer' }} onClick={loadMore}>
                        View More
                      </span>
                    </Typography>
                  </Stack>
                )}
              </Grid>
              <Grid item xs={4}>
                {notifications.length > 0 && (
                  <Stack direction="row" justifyContent="flex-end">
                    <Typography
                      variant="caption"
                      color="red"
                      textAlign="center"
                    >
                      <span
                        style={{ cursor: 'pointer' }}
                        onClick={handleRemoveAll}
                      >
                        Delete all
                      </span>
                    </Typography>
                  </Stack>
                )}
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Menu>
    </React.Fragment>
  );
};

export default NotificationCard;
