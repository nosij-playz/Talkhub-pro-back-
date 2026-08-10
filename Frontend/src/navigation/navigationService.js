import { CommonActions, createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

/**
 * Navigate to a screen
 * @param {string} name - Screen name
 * @param {object} params - Screen parameters (optional)
 */
export function navigate(name, params) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  } else {
    console.warn('Navigation not ready. Attempted to navigate to:', name);
    // Retry after a short delay
    setTimeout(() => {
      if (navigationRef.isReady()) {
        navigationRef.navigate(name, params);
      }
    }, 100);
  }
}

/**
 * Reset navigation stack to a specific screen
 * @param {string} routeName - Screen name to navigate to
 * @param {object} params - Screen parameters (optional)
 */
export function resetTo(routeName, params) {
  console.log('🔍 resetTo called with:', routeName);
  console.log('🔍 navigationRef.isReady():', navigationRef.isReady());

  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: routeName, params }],
      })
    );
    console.log('✅ Navigation reset to:', routeName);
  } else {
    console.warn('⚠️ Navigation not ready. Attempted to reset to:', routeName);
    // Retry after a short delay
    setTimeout(() => {
      if (navigationRef.isReady()) {
        navigationRef.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: routeName, params }],
          })
        );
        console.log('✅ Navigation reset (delayed) to:', routeName);
      }
    }, 100);
  }
}

/**
 * Reset navigation stack to multiple screens (e.g., for tab navigation)
 * @param {Array} routes - Array of route objects [{ name, params }]
 * @param {number} index - Index of the active route
 */
export function resetToMultiple(routes, index = 0) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index,
        routes,
      })
    );
  } else {
    console.warn('Navigation not ready. Attempted to reset to multiple routes.');
    setTimeout(() => {
      if (navigationRef.isReady()) {
        navigationRef.dispatch(
          CommonActions.reset({
            index,
            routes,
          })
        );
      }
    }, 100);
  }
}

/**
 * Go back to the previous screen
 */
export function goBack() {
  if (navigationRef.isReady()) {
    if (navigationRef.canGoBack()) {
      navigationRef.goBack();
    } else {
      console.warn('Cannot go back - no previous screen in stack.');
    }
  } else {
    console.warn('Navigation not ready. Attempted to go back.');
  }
}

/**
 * Get current route name
 * @returns {string|null} Current route name or null if not ready
 */
export function getCurrentRoute() {
  if (navigationRef.isReady()) {
    const route = navigationRef.getCurrentRoute();
    return route?.name || null;
  }
  return null;
}

/**
 * Get current route params
 * @returns {object|null} Current route params or null if not ready
 */
export function getCurrentParams() {
  if (navigationRef.isReady()) {
    const route = navigationRef.getCurrentRoute();
    return route?.params || null;
  }
  return null;
}

/**
 * Check if navigation is ready
 * @returns {boolean} True if navigation is ready
 */
export function isNavigationReady() {
  return navigationRef.isReady();
}

/**
 * Check if a screen exists in the navigation stack
 * @param {string} routeName - Screen name to check
 * @returns {boolean} True if the screen exists
 */
export function hasRoute(routeName) {
  if (navigationRef.isReady()) {
    const state = navigationRef.getRootState();
    return state?.routes?.some(route => route.name === routeName) || false;
  }
  return false;
}

/**
 * Get the root state of navigation
 * @returns {object|null} Root state or null if not ready
 */
export function getRootState() {
  if (navigationRef.isReady()) {
    return navigationRef.getRootState();
  }
  return null;
}

/**
 * Replace current screen with another (without adding to history)
 * @param {string} name - Screen name
 * @param {object} params - Screen parameters (optional)
 */
export function replace(name, params) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.replace(name, params)
    );
  } else {
    console.warn('Navigation not ready. Attempted to replace to:', name);
    setTimeout(() => {
      if (navigationRef.isReady()) {
        navigationRef.dispatch(
          CommonActions.replace(name, params)
        );
      }
    }, 100);
  }
}

/**
 * Push a screen to the stack
 * @param {string} name - Screen name
 * @param {object} params - Screen parameters (optional)
 */
export function push(name, params) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.push(name, params)
    );
  } else {
    console.warn('Navigation not ready. Attempted to push:', name);
    setTimeout(() => {
      if (navigationRef.isReady()) {
        navigationRef.dispatch(
          CommonActions.push(name, params)
        );
      }
    }, 100);
  }
}

/**
 * Pop to a specific screen in the stack
 * @param {string} routeName - Screen name to pop to
 */
export function popTo(routeName) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.popTo(routeName)
    );
  } else {
    console.warn('Navigation not ready. Attempted to pop to:', routeName);
    setTimeout(() => {
      if (navigationRef.isReady()) {
        navigationRef.dispatch(
          CommonActions.popTo(routeName)
        );
      }
    }, 100);
  }
}