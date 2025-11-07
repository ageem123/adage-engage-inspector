/**
 * Controller for the Engage Inspector Settings Dashboard
 * Displays current configuration settings from the backend API
 */
(function () {
    'use strict';

    angular
        .module('umbraco')
        .controller('EngageInspectorSettingsDashboardController', SettingsDashboardController);

    SettingsDashboardController.$inject = ['$http'];

    function SettingsDashboardController($http) {
        var vm = this;

        // Initialize state
        vm.loading = true;
        vm.error = null;
        vm.settings = {
            geminiApiKey: '',
            isConfigured: false
        };

        // Load settings on initialization
        activate();

        function activate() {
            loadSettings();
        }

        /**
         * Load settings from the backend API
         * NOTE: This endpoint will be created in Story 5.4
         * For now, this will fail gracefully with a placeholder message
         */
        function loadSettings() {
            vm.loading = true;
            vm.error = null;

            // TODO: Replace with actual API endpoint in Story 5.4
            // The endpoint will be something like: /umbraco/backoffice/api/EngageInspector/GetSettings
            $http.get('/umbraco/backoffice/EngageInspector/EngageInspectorApi/GetSettings')
                .then(function (response) {
                    vm.settings = response.data;
                    vm.loading = false;
                })
                .catch(function (error) {
                    // For Story 5.3, since the endpoint doesn't exist yet, show a helpful message
                    if (error.status === 404) {
                        vm.error = 'Settings API endpoint not yet implemented. This will be available in Story 5.4.';
                        // Show placeholder data for UI testing
                        vm.settings = {
                            geminiApiKey: '',
                            isConfigured: false
                        };
                    } else {
                        vm.error = 'Failed to load settings: ' + (error.data?.message || error.statusText);
                    }
                    vm.loading = false;
                });
        }
    }
})();
