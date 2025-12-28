import type { AppRouteRecordRaw, AppRouteModule } from '/@/router/types';

import { PAGE_NOT_FOUND_ROUTE, REDIRECT_ROUTE } from '/@/router/routes/basic';

import { mainOutRoutes } from './mainOut';
import { PageEnum } from '/@/enums/pageEnum';
import { t } from '/@/hooks/web/useI18n';

import { computed } from 'vue';

const modules = import.meta.glob('./modules/**/*.ts', { eager: true });

const routeModuleList: AppRouteModule[] = [];

// 加入到路由集合中
Object.keys(modules).forEach((key) => {
  const mod = (modules as Recordable)[key].default || {};
  const modList = Array.isArray(mod) ? [...mod] : [mod];
  routeModuleList.push(...modList);
});

export const asyncRoutes = [PAGE_NOT_FOUND_ROUTE, ...routeModuleList];

export const RootRoute: AppRouteRecordRaw = {
  path: '/',
  name: 'Root',
  redirect: PageEnum.BASE_HOME,
  meta: {
    title: 'Root',
  },
};

export const LoginRoute: AppRouteRecordRaw = {
  path: '/login',
  name: 'Login',
  //新版后台登录，如果想要使用旧版登录放开即可
  // component: () => import('/@/views/sys/login/Login.vue'),
  component: () => import('/@/views/system/loginmini/MiniLogin.vue'),
  meta: {
    title: t('routes.basic.login'),
  },
};

//update-begin---author:wangshuai ---date:20220629  for：auth2登录页面路由------------
export const Oauth2LoginRoute: AppRouteRecordRaw = {
  path: '/oauth2-app/login',
  name: 'oauth2-app-login',
  //新版钉钉免登录，如果想要使用旧版放开即可
  // component: () => import('/@/views/sys/login/OAuth2Login.vue'),
  component: () => import('/@/views/system/loginmini/OAuth2Login.vue'),
  meta: {
    title: t('routes.oauth2.login'),
  },
};
//update-end---author:wangshuai ---date:20220629  for：auth2登录页面路由------------

/**
 * 【通过token直接静默登录】流程办理登录页面 中转跳转
 */
export const TokenLoginRoute: AppRouteRecordRaw = {
  path: '/tokenLogin',
  name: 'TokenLoginRoute',
  component: () => import('/@/views/sys/login/TokenLoginPage.vue'),
  meta: {
    title: '带token登录页面',
    ignoreAuth: true,
  },
};

// 自己添加路由
export const SeaPageRoute: AppRouteRecordRaw = {
  path: '/SeaPage',
  name: 'SeaPage',
  component: () => import('/@/components/ThreeDMappingMain/ThreeDMappingMain.vue'),
  meta: {
    title: '海上平台监控',
  },
};
import DogPage from '@/components/robot/Dog.vue';
export const DogPageRoute: AppRouteRecordRaw = {
  path: '/DogPage',
  name: 'DogPage',
  component: DogPage,
  meta: {
    title: '机器人页面',
  },
};
export const CameraPaperPointRoute: AppRouteRecordRaw = {
  path: '/camera_paper_point',
  name: 'camera_paper_point',
  component: () => import('@/components/test/camera_paper_point.vue'),
  meta: {
    title: '相机点位',
  },
};

export const CameraPaperPointShowRoute: AppRouteRecordRaw = {
  path: '/camera_paper_point_show',
  name: 'camera_paper_point_show',
  component: () => import('@/components/test/camera_paper_point_show.vue'),
  meta: {
    title: '相机点位展示',
  },
};

export const StreamRedisWebsocketRoute: AppRouteRecordRaw = {
  path: '/test/stream_redis_websocket',
  name: 'stream_redis_websocket',
  component: () => import('@/components/test/stream_redis_websocket.vue'),
  meta: {
    title: 'Redis Websocket流',
  },
};

export const JessibucaTestRoute: AppRouteRecordRaw = {
  path: '/test/JessibucaTest',
  name: 'JessibucaTest',
  component: () => import('@/components/test/JessibucaTest.vue'),
  meta: {
    title: 'Jessibuca测试',
  },
};
// Basic routing without permission
export const basicRoutes = [
  LoginRoute, 
  RootRoute, 
  ...mainOutRoutes, 
  REDIRECT_ROUTE, 
  PAGE_NOT_FOUND_ROUTE, 
  TokenLoginRoute, 
  Oauth2LoginRoute,
  SeaPageRoute,
  // 添加新的路由
  DogPageRoute,
  CameraPaperPointRoute,
  CameraPaperPointShowRoute,
  StreamRedisWebsocketRoute,
  JessibucaTestRoute
];
