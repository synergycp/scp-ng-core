(function () {
  'use strict';

  angular
    .module('scp.core.mixins')
    .service('$debounce', debounce)
    ;

  /**
   * @ngInject
   */
  function debounce($timeout, $q) {
    return function (func, wait, immediate, invokeApply) {
      var timeout, args, context, result, deferred;

      function debounce() {
        /* jshint validthis:true */
        context = this;
        args = arguments;

        clearTimer();

        if (immediate) {
          return $q.when(null).then(later);
        }

        // Every call inside one debounce window gets the result of the call
        // that finally runs. Rejecting the superseded calls with "canceled"
        // made AngularJS log them as unhandled rejections.
        var current = deferred = deferred || $q.defer();
        timeout = $timeout(later, wait, invokeApply);
        timeout.then(function (value) {
          settle(current).resolve(value);
        }, function (reason) {
          if (reason !== 'canceled') {
            settle(current).reject(reason);
          }
        });

        return current.promise;

        function later() {
          timeout = null;

          return func.apply(context, args);
        }
      }

      debounce.cancel = cancel;

      return debounce;

      function settle(current) {
        if (deferred === current) {
          deferred = null;
        }

        return current;
      }

      function clearTimer() {
        if (timeout) {
          $timeout.cancel(timeout);
        }
        timeout = null;
      }

      function cancel() {
        clearTimer();
        if (deferred) {
          settle(deferred).reject('canceled');
        }
      }
    };
  }
})();
