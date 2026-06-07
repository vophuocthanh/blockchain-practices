// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/**
 * @title SupplyChainTracker
 * @notice Ghi nhận & xác minh sự kiện chuỗi cung ứng nông sản trên blockchain
 * @dev Mỗi sự kiện được ghi immutable, không thể sửa đổi
 */
contract SupplyChainTracker {
    // ============ STRUCTS ============

    /// @notice Các giai đoạn trong chuỗi cung ứng
    enum SupplyChainAction {
        HARVEST,        // 0 - Thu hoạch
        PROCESS,        // 1 - Chế biến
        PACKAGE,        // 2 - Đóng gói
        TRANSPORT,      // 3 - Vận chuyển
        STORE,          // 4 - Lưu kho
        QUALITY_CHECK,  // 5 - Kiểm định chất lượng
        CERTIFY,        // 6 - Chứng nhận
        DELIVER,        // 7 - Giao hàng
        RETAIL          // 8 - Bán lẻ
    }

    struct SupplyChainEvent {
        string productId;           // Mã sản phẩm
        uint256 step;               // Số bước trong chuỗi
        SupplyChainAction action;   // Hành động
        uint256 timestamp;          // Thời gian
        string location;            // Địa điểm
        string responsibleParty;    // Bên chịu trách nhiệm
        int16 temperature;          // Nhiệt độ (°C * 10 để tránh float)
        uint8 humidity;             // Độ ẩm (%)
        string notes;               // Ghi chú
        address recordedBy;         // Người ghi nhận
        bool verified;              // Đã xác minh chưa
    }

    // ============ STATE ============

    /// @notice Mapping productId -> array of events
    mapping(string => SupplyChainEvent[]) private _events;

    /// @notice Mapping eventId -> event index in product array
    mapping(bytes32 => bool) private _eventHashes;

    /// @notice Mapping productId -> current step count
    mapping(string => uint256) private _stepCounts;

    /// @notice Danh sách tất cả productId đã có sự kiện
    string[] private _trackedProducts;

    /// @notice Authorized verifiers
    mapping(address => bool) private _verifiers;

    // ============ EVENTS ============

    event EventRecorded(
        bytes32 indexed eventHash,
        string indexed productId,
        SupplyChainAction indexed action,
        uint256 step,
        address recordedBy,
        uint256 timestamp
    );

    event EventVerified(
        bytes32 indexed eventHash,
        string indexed productId,
        uint256 step,
        address verifiedBy
    );

    event VerifierAdded(address indexed verifier, address indexed addedBy);
    event VerifierRemoved(address indexed verifier, address indexed removedBy);

    // ============ ERRORS ============

    error EventAlreadyExists(bytes32 eventHash);
    error ProductNotRegistered(string productId);
    error NotAuthorized(address caller);

    // ============ MODIFIERS ============

    modifier onlyVerifier() {
        if (!_verifiers[msg.sender]) revert NotAuthorized(msg.sender);
        _;
    }

    // ============ CONSTRUCTOR ============

    constructor() {
        _verifiers[msg.sender] = true; // Deployer is first verifier
    }

    // ============ FUNCTIONS ============

    /**
     * @notice Ghi nhận một sự kiện chuỗi cung ứng mới
     */
    function recordEvent(
        string calldata _productId,
        SupplyChainAction _action,
        string calldata _location,
        string calldata _responsibleParty,
        int16 _temperature,
        uint8 _humidity,
        string calldata _notes
    ) external returns (bytes32) {
        bytes32 eventHash = keccak256(
            abi.encodePacked(
                _productId,
                _action,
                _location,
                _responsibleParty,
                block.timestamp,
                msg.sender
            )
        );

        if (_eventHashes[eventHash]) {
            revert EventAlreadyExists(eventHash);
        }

        uint256 step = _stepCounts[_productId];
        _stepCounts[_productId] = step + 1;

        _events[_productId].push(
            SupplyChainEvent({
                productId: _productId,
                step: step + 1,
                action: _action,
                timestamp: block.timestamp,
                location: _location,
                responsibleParty: _responsibleParty,
                temperature: _temperature,
                humidity: _humidity,
                notes: _notes,
                recordedBy: msg.sender,
                verified: false
            })
        );

        _eventHashes[eventHash] = true;

        if (step == 0 && _events[_productId].length == 1) {
            _trackedProducts.push(_productId);
        }

        emit EventRecorded(
            eventHash,
            _productId,
            _action,
            step + 1,
            msg.sender,
            block.timestamp
        );

        return eventHash;
    }

    /**
     * @notice Xác minh một sự kiện (chỉ verifier)
     */
    function verifyEvent(
        string calldata _productId,
        uint256 _stepIndex
    ) external onlyVerifier {
        SupplyChainEvent[] storage events = _events[_productId];
        require(_stepIndex < events.length, "Invalid step index");

        events[_stepIndex].verified = true;

        emit EventVerified(
            keccak256(
                abi.encodePacked(
                    _productId,
                    events[_stepIndex].action,
                    events[_stepIndex].location,
                    events[_stepIndex].responsibleParty,
                    events[_stepIndex].timestamp,
                    events[_stepIndex].recordedBy
                )
            ),
            _productId,
            _stepIndex,
            msg.sender
        );
    }

    /**
     * @notice Lấy tất cả sự kiện của một sản phẩm
     */
    function getProductEvents(
        string calldata _productId
    ) external view returns (SupplyChainEvent[] memory) {
        return _events[_productId];
    }

    /**
     * @notice Lấy một sự kiện cụ thể
     */
    function getSupplyChainEvent(
        string calldata _productId,
        uint256 _stepIndex
    ) external view returns (SupplyChainEvent memory) {
        require(_stepIndex < _events[_productId].length, "Invalid step index");
        return _events[_productId][_stepIndex];
    }

    /**
     * @notice Lấy số lượng sự kiện của sản phẩm
     */
    function getEventCount(
        string calldata _productId
    ) external view returns (uint256) {
        return _events[_productId].length;
    }

    /**
     * @notice Lấy danh sách sản phẩm đã được tracking
     */
    function getTrackedProducts() external view returns (string[] memory) {
        return _trackedProducts;
    }

    /**
     * @notice Lấy tổng số sản phẩm đang tracking
     */
    function getTrackedProductCount() external view returns (uint256) {
        return _trackedProducts.length;
    }

    // ============ VERIFIER MANAGEMENT ============

    function addVerifier(address _verifier) external onlyVerifier {
        _verifiers[_verifier] = true;
        emit VerifierAdded(_verifier, msg.sender);
    }

    function removeVerifier(address _verifier) external onlyVerifier {
        _verifiers[_verifier] = false;
        emit VerifierRemoved(_verifier, msg.sender);
    }

    function isVerifier(address _account) external view returns (bool) {
        return _verifiers[_account];
    }
}
