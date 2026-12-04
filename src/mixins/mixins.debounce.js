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
      var timeout, args, context, result;

      function debounce() {
        /* jshint validthis:true */
        context = this;
        args = arguments;

        cancel();

        if (immediate) {
          return $q.when(null).then(later);
        }

        var pending = $q.defer();
        timeout = $timeout(later, wait, invokeApply);
        // A superseded call stays pending instead of rejecting with
        // "canceled", which AngularJS logs as an unhandled rejection.
        timeout.then(pending.resolve, function (reason) {
          if (reason !== 'canceled') {
            pending.reject(reason);
          }
        });

        return pending.promise;

        function later() {
          timeout = null;

          return func.apply(context, args);
        }
      }

      debounce.cancel = cancel;

      return debounce;

      function cancel() {
        if (timeout) {
          $timeout.cancel(timeout);
        }
        timeout = null;
      }
    };
  }
})();
