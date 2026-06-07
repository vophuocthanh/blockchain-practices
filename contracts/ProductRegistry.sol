// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/**
 * @title ProductRegistry
 * @notice Đăng ký sản phẩm nông sản lên blockchain - minh bạch nguồn gốc
 * @dev Mỗi sản phẩm được gán một immutable record trên blockchain
 */
contract ProductRegistry {
    // ============ STRUCTS ============

    struct Product {
        string productId;       // Mã sản phẩm (vd: PROD-RICE-001)
        string name;            // Tên sản phẩm
        string category;        // Danh mục (RICE, COFFEE, TEA, ...)
        string origin;          // Nguồn gốc / địa danh
        string farmName;        // Tên trang trại
        string farmerId;        // Mã nông dân
        uint256 harvestDate;    // Ngày thu hoạch (timestamp)
        address registeredBy;   // Địa chỉ ví người đăng ký
        uint256 registeredAt;   // Thời điểm đăng ký (timestamp)
        bool exists;            // Cờ kiểm tra tồn tại
    }

    // ============ STATE ============

    /// @notice Mapping productId -> Product
    mapping(string => Product) private _products;

    /// @notice Danh sách tất cả productId đã đăng ký
    string[] private _productIds;

    /// @notice Mapping farmer -> productIds
    mapping(address => string[]) private _farmerProducts;

    // ============ EVENTS ============

    event ProductRegistered(
        string indexed productId,
        string name,
        string category,
        string origin,
        address indexed registeredBy,
        uint256 timestamp
    );

    // ============ ERRORS ============

    error ProductAlreadyExists(string productId);
    error ProductNotFound(string productId);
    error Unauthorized(address caller);

    // ============ FUNCTIONS ============

    /**
     * @notice Đăng ký sản phẩm mới lên blockchain
     * @param _productId Mã sản phẩm duy nhất
     * @param _name Tên sản phẩm
     * @param _category Danh mục nông sản
     * @param _origin Nguồn gốc xuất xứ
     * @param _farmName Tên trang trại / HTX
     * @param _farmerId Mã định danh nông dân
     * @param _harvestDate Ngày thu hoạch (Unix timestamp)
     */
    function registerProduct(
        string calldata _productId,
        string calldata _name,
        string calldata _category,
        string calldata _origin,
        string calldata _farmName,
        string calldata _farmerId,
        uint256 _harvestDate
    ) external {
        if (_products[_productId].exists) {
            revert ProductAlreadyExists(_productId);
        }

        _products[_productId] = Product({
            productId: _productId,
            name: _name,
            category: _category,
            origin: _origin,
            farmName: _farmName,
            farmerId: _farmerId,
            harvestDate: _harvestDate,
            registeredBy: msg.sender,
            registeredAt: block.timestamp,
            exists: true
        });

        _productIds.push(_productId);
        _farmerProducts[msg.sender].push(_productId);

        emit ProductRegistered(
            _productId,
            _name,
            _category,
            _origin,
            msg.sender,
            block.timestamp
        );
    }

    /**
     * @notice Lấy thông tin sản phẩm
     * @param _productId Mã sản phẩm
     */
    function getProduct(
        string calldata _productId
    ) external view returns (Product memory) {
        if (!_products[_productId].exists) {
            revert ProductNotFound(_productId);
        }
        return _products[_productId];
    }

    /**
     * @notice Kiểm tra sản phẩm đã tồn tại chưa
     */
    function productExists(string calldata _productId) external view returns (bool) {
        return _products[_productId].exists;
    }

    /**
     * @notice Lấy tổng số sản phẩm đã đăng ký
     */
    function getProductCount() external view returns (uint256) {
        return _productIds.length;
    }

    /**
     * @notice Lấy danh sách productId theo trang (phân trang)
     */
    function getProductIds(
        uint256 _offset,
        uint256 _limit
    ) external view returns (string[] memory ids, uint256 total) {
        total = _productIds.length;
        uint256 end = _offset + _limit;
        if (end > total) end = total;
        if (_offset >= total) return (new string[](0), total);

        ids = new string[](end - _offset);
        for (uint256 i = _offset; i < end; i++) {
            ids[i - _offset] = _productIds[i];
        }
    }

    /**
     * @notice Lấy danh sách sản phẩm của một farmer
     */
    function getFarmerProducts(
        address _farmer
    ) external view returns (string[] memory) {
        return _farmerProducts[_farmer];
    }
}
