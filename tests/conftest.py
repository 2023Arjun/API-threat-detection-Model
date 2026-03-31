import pytest

# --- 1. NEUTRALIZED FIXTURE ---
@pytest.fixture
def ml_logger():
    """
    DUMMY FIXTURE: This fixture is kept so that existing test cases 
    referencing 'ml_logger' do not break. 
    It performs no file operations, allowing the Node.js middleware 
    to handle all data collection into traffic_logs.csv.
    """
    def dummy_log(response_obj=None):
        # We do nothing here. The Node.js app is already logging this.
        pass
    
    return dummy_log

# --- 2. TEST REPORTING HOOK ---
@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """
    This hook captures the success/failure of each test case.
    It is required for generating the 'Testing_Evidence_Report.html'.
    """
    outcome = yield
    rep = outcome.get_result()
    setattr(item, "rep_" + rep.when, rep)