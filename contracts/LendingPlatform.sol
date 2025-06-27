// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract LendingPlatform is ReentrancyGuard, Ownable {
    struct LoanRequest {
        uint256 id;
        address borrower;
        uint256 amount;
        uint256 interestRate;
        uint256 duration;
        uint256 collateralAmount;
        address collateralToken;
        bool isActive;
        bool isFunded;
        uint256 createdAt;
        string purpose;
    }

    struct Loan {
        uint256 requestId;
        address lender;
        address borrower;
        uint256 amount;
        uint256 interestRate;
        uint256 duration;
        uint256 startTime;
        uint256 collateralAmount;
        address collateralToken;
        bool isRepaid;
        bool isDefaulted;
        uint256 repaidAmount;
    }

    mapping(uint256 => LoanRequest) public loanRequests;
    mapping(uint256 => Loan) public loans;
    mapping(address => uint256[]) public userLoanRequests;
    mapping(address => uint256[]) public userLoans;
    mapping(address => bool) public supportedTokens;

    uint256 public nextRequestId = 1;
    uint256 public nextLoanId = 1;
    uint256 public platformFee = 100; // 1% in basis points
    uint256 public constant BASIS_POINTS = 10000;

    IERC20 public baseToken;

    event LoanRequestCreated(
        uint256 indexed requestId,
        address indexed borrower,
        uint256 amount,
        uint256 interestRate,
        uint256 duration
    );

    event LoanFunded(
        uint256 indexed loanId,
        uint256 indexed requestId,
        address indexed lender,
        address borrower,
        uint256 amount
    );

    event LoanRepaid(
        uint256 indexed loanId,
        uint256 amount,
        uint256 interest
    );

    event LoanDefaulted(
        uint256 indexed loanId,
        uint256 collateralSeized
    );

    constructor(address _baseToken) {
        baseToken = IERC20(_baseToken);
        supportedTokens[_baseToken] = true;
    }

    function createLoanRequest(
        uint256 _amount,
        uint256 _interestRate,
        uint256 _duration,
        uint256 _collateralAmount,
        address _collateralToken,
        string memory _purpose
    ) external {
        require(_amount > 0, "Amount must be greater than 0");
        require(_interestRate > 0, "Interest rate must be greater than 0");
        require(_duration > 0, "Duration must be greater than 0");
        require(supportedTokens[_collateralToken], "Collateral token not supported");
        require(_collateralAmount > 0, "Collateral amount must be greater than 0");

        IERC20(_collateralToken).transferFrom(msg.sender, address(this), _collateralAmount);

        loanRequests[nextRequestId] = LoanRequest({
            id: nextRequestId,
            borrower: msg.sender,
            amount: _amount,
            interestRate: _interestRate,
            duration: _duration,
            collateralAmount: _collateralAmount,
            collateralToken: _collateralToken,
            isActive: true,
            isFunded: false,
            createdAt: block.timestamp,
            purpose: _purpose
        });

        userLoanRequests[msg.sender].push(nextRequestId);

        emit LoanRequestCreated(nextRequestId, msg.sender, _amount, _interestRate, _duration);
        nextRequestId++;
    }

    function fundLoan(uint256 _requestId) external nonReentrant {
        LoanRequest storage request = loanRequests[_requestId];
        require(request.isActive, "Loan request not active");
        require(!request.isFunded, "Loan already funded");
        require(request.borrower != msg.sender, "Cannot fund your own loan");

        uint256 platformFeeAmount = (request.amount * platformFee) / BASIS_POINTS;
        uint256 loanAmount = request.amount - platformFeeAmount;

        baseToken.transferFrom(msg.sender, request.borrower, loanAmount);
        baseToken.transferFrom(msg.sender, owner(), platformFeeAmount);

        loans[nextLoanId] = Loan({
            requestId: _requestId,
            lender: msg.sender,
            borrower: request.borrower,
            amount: request.amount,
            interestRate: request.interestRate,
            duration: request.duration,
            startTime: block.timestamp,
            collateralAmount: request.collateralAmount,
            collateralToken: request.collateralToken,
            isRepaid: false,
            isDefaulted: false,
            repaidAmount: 0
        });

        userLoans[msg.sender].push(nextLoanId);
        userLoans[request.borrower].push(nextLoanId);

        request.isFunded = true;
        request.isActive = false;

        emit LoanFunded(nextLoanId, _requestId, msg.sender, request.borrower, request.amount);
        nextLoanId++;
    }

    function repayLoan(uint256 _loanId) external nonReentrant {
        Loan storage loan = loans[_loanId];
        require(loan.borrower == msg.sender, "Only borrower can repay");
        require(!loan.isRepaid, "Loan already repaid");
        require(!loan.isDefaulted, "Loan already defaulted");

        uint256 interest = calculateInterest(loan.amount, loan.interestRate, loan.duration);
        uint256 totalRepayment = loan.amount + interest;

        baseToken.transferFrom(msg.sender, loan.lender, totalRepayment);
        IERC20(loan.collateralToken).transfer(loan.borrower, loan.collateralAmount);

        loan.isRepaid = true;
        loan.repaidAmount = totalRepayment;

        emit LoanRepaid(_loanId, loan.amount, interest);
    }

    function defaultLoan(uint256 _loanId) external {
        Loan storage loan = loans[_loanId];
        require(loan.lender == msg.sender, "Only lender can call default");
        require(!loan.isRepaid, "Loan already repaid");
        require(!loan.isDefaulted, "Loan already defaulted");
        require(block.timestamp > loan.startTime + loan.duration, "Loan not yet due");

        IERC20(loan.collateralToken).transfer(loan.lender, loan.collateralAmount);

        loan.isDefaulted = true;

        emit LoanDefaulted(_loanId, loan.collateralAmount);
    }

    function calculateInterest(uint256 _amount, uint256 _rate, uint256 _duration) public pure returns (uint256) {
        return (_amount * _rate * _duration) / (365 days * BASIS_POINTS);
    }

    function getActiveLoanRequests() external view returns (LoanRequest[] memory) {
        uint256 activeCount = 0;
        for (uint256 i = 1; i < nextRequestId; i++) {
            if (loanRequests[i].isActive && !loanRequests[i].isFunded) {
                activeCount++;
            }
        }

        LoanRequest[] memory activeRequests = new LoanRequest[](activeCount);
        uint256 index = 0;
        for (uint256 i = 1; i < nextRequestId; i++) {
            if (loanRequests[i].isActive && !loanRequests[i].isFunded) {
                activeRequests[index] = loanRequests[i];
                index++;
            }
        }

        return activeRequests;
    }

    function getUserLoanRequests(address _user) external view returns (uint256[] memory) {
        return userLoanRequests[_user];
    }

    function getUserLoans(address _user) external view returns (uint256[] memory) {
        return userLoans[_user];
    }

    function addSupportedToken(address _token) external onlyOwner {
        supportedTokens[_token] = true;
    }

    function removeSupportedToken(address _token) external onlyOwner {
        supportedTokens[_token] = false;
    }

    function setPlatformFee(uint256 _fee) external onlyOwner {
        require(_fee <= 1000, "Fee cannot exceed 10%");
        platformFee = _fee;
    }

    function emergencyWithdraw(address _token, uint256 _amount) external onlyOwner {
        IERC20(_token).transfer(owner(), _amount);
    }
    /// ✅ Added for frontend compatibility (required in LoanClosure.jsx)
    function totalLoans() public view returns (uint256) {
        return nextLoanId - 1;
    }
}
