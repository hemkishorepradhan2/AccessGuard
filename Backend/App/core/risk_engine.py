from typing import List


SENSITIVITY_MAP = {
    "/admin/logs": 15, 
    "/admin/users": 40,
    "/admin/reports": 40,
    "/admin/data": 40,
    "/admin/settings": 40,
    "/admin/users/create": 50,
    "/user/settings": 10,
    "/user/profile": 5,
}


def calculate_risk(
    user_role: str,
    endpoint: str,
    request_count: int = 0,
    required_roles: List[str] = None,
    failed_login_count: int = 0,
    token_age_seconds: int = 0,
    token_reuse_count: int = 0,
    ip_change: bool = False,
    ua_change: bool = False,
) -> int:
    """Calculate a 0-100 risk score for a request using multiple signals.
    
    Risk Score = Base Risk + Endpoint Sensitivity Risk + Behavior Risk
    
    NOTE: Role authorization is checked BEFORE this function in dependencies.py
    This function evaluates behavioral risk, not authorization.

    Signals considered:
    - Endpoint sensitivity: per-endpoint mapping (0-50 points)
    - Request frequency: behavior (0-40 points)
    - Failed login attempts: strong brute-force indicator (0-45 points)
    - Token reuse: strong token theft indicator (0-50 points)
    - IP/UA changes: medium anomaly indicators (0-28 points combined)
    - Token age: minor risk factor (0-12 points)
    """
    risk_score = 0  

    
    sensitivity = SENSITIVITY_MAP.get(endpoint, 0)
    risk_score += sensitivity

   
    if request_count > 300: 
        risk_score += 40
    elif request_count > 150: 
        risk_score += 25
    elif request_count > 80: 
        risk_score += 15
    elif request_count > 40:  
        risk_score += 8

    

    
    if failed_login_count >= 15: 
        risk_score += 45
    elif failed_login_count >= 10: 
        risk_score += 35
    elif failed_login_count >= 5:  
        risk_score += 20
    elif failed_login_count >= 3:  
        risk_score += 10

    
    if token_reuse_count >= 5:  
        risk_score += 50
    elif token_reuse_count >= 3:  
        risk_score += 40
    elif token_reuse_count == 2: 
        risk_score += 25
    elif token_reuse_count == 1:  
        risk_score += 10

    
    if ip_change:
        risk_score += 15  # significant change
    if ua_change:
        risk_score += 13  # browser or device change

    # Token age (older tokens slightly more risky due to longer exposure)
    if token_age_seconds > 60 * 60 * 24 * 7:  # older than 7 days
        risk_score += 12  # minor risk factor
    elif token_age_seconds > 60 * 60 * 24:  # older than 1 day
        risk_score += 6  # negligible risk factor

    # cap between 0 and 100
    risk_score = max(0, min(100, risk_score))
    return risk_score


def evaluate_risk_score(risk_score: int) -> str:
    """
    Evaluate risk score and return access decision.
    Decision logic per Zero-Trust spec:
    - Allow: Low risk (0-30)
    - Allow+Log: Medium risk (31-60) - allow but log heavily
    - Deny: High risk (61-100) - block access
    """
    if risk_score <= 30:
        return "allow"
    elif 31 <= risk_score <= 60:
        return "allow+log"
    else:
        return "deny"
